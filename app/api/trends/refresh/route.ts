import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import {
  fetchFromSource,
  calculateTrendScore,
  deduplicateTrends,
  SourceConfig,
} from '@/lib/trends'

// POST /api/trends/refresh - Manually refresh trends for current user
// Optional body: { sourceId: string } to refresh only specific source
export async function POST(request: NextRequest) {
  try {
    const userId = await requireAuth()

    // Check if specific source requested and if we should clear existing
    let sourceId: string | null = null
    let clearExisting = false
    try {
      const body = await request.json()
      sourceId = body.sourceId || null
      clearExisting = body.clearExisting === true
    } catch {
      // No body or invalid JSON - refresh all sources
    }

    console.log(`🔄 Manual refresh for user: ${userId}${sourceId ? `, source: ${sourceId}` : ' (all sources)'}`)

    // Get user's active sources (or specific source)
    const sources = await prisma.trendSource.findMany({
      where: {
        userId,
        isActive: true,
        ...(sourceId ? { id: sourceId } : {}),
      },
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
            city: config.city,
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
            keywords: config.keywords,
            freshness: config.freshness || 'pw',
          }
        } else if (source.type === 'telegram_query') {
          sourceConfig = {
            type: 'telegram_query' as const,
            channels: config.channels || [],
            keywords: config.keywords,
            freshness: config.freshness || 'pw',
          }
        } else if (source.type === 'news_query') {
          sourceConfig = {
            type: 'news_query' as const,
            keywords: config.keywords,
            searchMode: config.searchMode || 'exact',
            freshness: config.freshness || 'pw',
            region: config.region || 'RU',
            city: config.city,
            excludeWords: config.excludeWords || [],
            rssUrls: config.rssUrls || [],
          }
        } else {
          console.log(`⚠️ Unknown source type: ${source.type}`)
          continue
        }

        // Clear existing trends for this source if requested (useful after editing query)
        if (clearExisting || sourceId) {
          const deleted = await prisma.trend.deleteMany({
            where: { sourceId: source.id },
          })
          console.log(`   Cleared ${deleted.count} existing trends`)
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

        // Calculate basic scores (skip AI scoring for manual refresh to be faster)
        const keywords =
          source.type === 'brave_search' || source.type === 'news_query'
            ? config.keywords || []
            : source.type === 'telegram_channel' || source.type === 'telegram_query'
              ? config.keywords || []
              : []
        const scoredItems = newItems.map((item) => ({
          ...item,
          score: calculateTrendScore(item, keywords),
        }))

        // Save to database (top 20 items per source)
        const itemsToSave = scoredItems
          .sort((a, b) => b.score - a.score)
          .slice(0, 20)

        if (itemsToSave.length > 0) {
          await prisma.trend.createMany({
            data: itemsToSave.map((item) => ({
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

          totalFetched += itemsToSave.length
        }

        // Update lastFetched
        await prisma.trendSource.update({
          where: { id: source.id },
          data: { lastFetched: new Date() },
        })

        console.log(`   ✅ Saved ${itemsToSave.length} trends`)
      } catch (sourceError) {
        const errorMsg = `Error fetching from ${source.name}: ${sourceError}`
        console.error(`   ❌ ${errorMsg}`)
        errors.push(errorMsg)
      }
    }

    console.log(`✅ Manual refresh complete. Total new: ${totalFetched}`)

    return NextResponse.json({
      success: true,
      fetched: totalFetched,
      sources: sources.length,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error) {
    console.error('❌ Error in manual refresh:', error)

    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to refresh trends',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
