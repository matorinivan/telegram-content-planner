import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  fetchFromSource,
  calculateTrendScore,
  deduplicateTrends,
  TrendItem,
  SourceConfig,
} from '@/lib/trends'
import { scoreTrendRelevance } from '@/lib/ai/trends'

// Минимальный AI score для сохранения тренда
const MIN_RELEVANCE_SCORE = 30

// Лимит AI запросов за один cron run (для экономии)
const AI_SCORING_LIMIT = 20

// GET /api/cron/fetch-trends - Fetch trends from all active sources
export async function GET(request: NextRequest) {
  console.log('🔄 Starting trends fetch...')

  try {
    // Get all active sources
    const sources = await prisma.trendSource.findMany({
      where: { isActive: true },
    })

    console.log(`📋 Found ${sources.length} active sources`)

    if (sources.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No active sources',
        fetched: 0,
      })
    }

    let totalFetched = 0
    const errors: string[] = []

    // Process each source
    for (const source of sources) {
      try {
        console.log(`📡 Fetching from source: ${source.name} (${source.type})`)

        const config = source.config as any

        // Build source config based on type
        let sourceConfig: SourceConfig
        if (source.type === 'brave_search') {
          sourceConfig = {
            type: 'brave_search' as const,
            keywords: config.keywords || [],
            region: config.region || 'RU',
            searchMode: config.searchMode || 'exact',
            freshness: config.freshness || 'pw',
            excludeWords: config.excludeWords || [],
          }
        } else if (source.type === 'rss') {
          sourceConfig = {
            type: 'rss' as const,
            url: config.url,
          }
        } else if (source.type === 'telegram_channel') {
          sourceConfig = {
            type: 'telegram_channel' as const,
            username: config.username,
          }
        } else {
          console.log(`⚠️ Unknown source type: ${source.type}`)
          continue
        }

        // Fetch trends
        const items = await fetchFromSource(sourceConfig)
        console.log(`   Fetched ${items.length} items`)

        // Deduplicate
        const unique = deduplicateTrends(items)
        console.log(`   After dedup: ${unique.length} items`)

        // Get existing trend URLs to avoid duplicates
        const existingUrls = new Set(
          (
            await prisma.trend.findMany({
              where: {
                sourceId: source.id,
                url: { not: null },
              },
              select: { url: true },
            })
          ).map((t) => t.url)
        )

        // Filter out already existing trends
        const newItems = unique.filter(
          (item) => !item.url || !existingUrls.has(item.url)
        )
        console.log(`   New items: ${newItems.length}`)

        // Calculate basic scores
        const keywords =
          source.type === 'brave_search' ? config.keywords || [] : []
        const scoredItems = newItems.map((item) => ({
          ...item,
          score: calculateTrendScore(item, keywords),
        }))

        // AI Scoring - filter out irrelevant trends
        // Only score top items to save API costs
        const itemsToScore = scoredItems
          .sort((a, b) => b.score - a.score)
          .slice(0, AI_SCORING_LIMIT)

        const niche = config.niche || keywords.join(' ') || source.name
        const aiScoredItems: typeof scoredItems = []
        let aiFilteredCount = 0

        console.log(`   🤖 AI scoring ${itemsToScore.length} items for niche: "${niche}"`)

        for (const item of itemsToScore) {
          try {
            const aiScore = await scoreTrendRelevance(
              {
                title: item.title,
                description: item.description || '',
              },
              niche
            )

            if (aiScore >= MIN_RELEVANCE_SCORE) {
              // Combine basic score with AI score (weighted average)
              const combinedScore = Math.round(item.score * 0.3 + aiScore * 0.7)
              aiScoredItems.push({
                ...item,
                score: combinedScore,
              })
            } else {
              aiFilteredCount++
              console.log(`   ⛔ Filtered: "${item.title.substring(0, 50)}..." (AI score: ${aiScore})`)
            }
          } catch (aiError) {
            // If AI scoring fails, keep the item with basic score
            console.log(`   ⚠️ AI scoring failed for item, keeping with basic score`)
            aiScoredItems.push(item)
          }
        }

        console.log(`   🎯 AI filtered out ${aiFilteredCount} irrelevant items`)

        // Save to database
        if (aiScoredItems.length > 0) {
          await prisma.trend.createMany({
            data: aiScoredItems.map((item) => ({
              sourceId: source.id,
              title: item.title,
              description: item.description || null,
              url: item.url || null,
              imageUrl: item.imageUrl || null,
              score: item.score,
              publishedAt: item.publishedAt,
            })),
            skipDuplicates: true,
          })

          totalFetched += aiScoredItems.length
        }

        // Update lastFetched
        await prisma.trendSource.update({
          where: { id: source.id },
          data: { lastFetched: new Date() },
        })

        console.log(`   ✅ Saved ${aiScoredItems.length} relevant trends (filtered ${aiFilteredCount} irrelevant)`)
      } catch (sourceError) {
        const errorMsg = `Error fetching from ${source.name}: ${sourceError}`
        console.error(`   ❌ ${errorMsg}`)
        errors.push(errorMsg)
      }
    }

    // Cleanup old trends (older than 7 days and not used)
    const cleanupCutoff = new Date()
    cleanupCutoff.setDate(cleanupCutoff.getDate() - 7)

    const deleted = await prisma.trend.deleteMany({
      where: {
        fetchedAt: { lt: cleanupCutoff },
        isUsed: false,
      },
    })

    console.log(`🧹 Cleaned up ${deleted.count} old trends`)
    console.log(`✅ Trends fetch complete. Total new: ${totalFetched}`)

    return NextResponse.json({
      success: true,
      fetched: totalFetched,
      sources: sources.length,
      cleaned: deleted.count,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error) {
    console.error('❌ Error in trends fetch cron:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch trends',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
