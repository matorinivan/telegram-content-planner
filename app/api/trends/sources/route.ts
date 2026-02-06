import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import { z } from 'zod'

// Schema for a single source
const SingleSourceSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['brave_search', 'rss', 'telegram_channel', 'telegram_query', 'news_query']),
  config: z.union([
    // Brave Search config
    z.object({
      keywords: z.array(z.string()).min(1).max(10),
      region: z.string().optional().default('RU'),
      city: z.string().optional(),
      searchMode: z.enum(['exact', 'all', 'any']).optional(),
      freshness: z.string().optional(),
      excludeWords: z.array(z.string()).optional(),
      niche: z.string().optional(),
    }),
    // RSS config
    z.object({
      url: z.string().url(),
    }),
    // Telegram channel config (single channel)
    z.object({
      username: z.string().min(1).max(100),
      keywords: z.array(z.string()).optional(),
      freshness: z.string().optional(),
    }),
    // Telegram query config (multiple channels)
    z.object({
      channels: z.array(z.string()).min(1).max(50),
      keywords: z.array(z.string()).optional(),
      freshness: z.string().optional(),
    }),
    // News query config (combined search + RSS)
    z.object({
      keywords: z.array(z.string()).optional(),
      searchMode: z.enum(['exact', 'all', 'any']).optional(),
      freshness: z.string().optional(),
      region: z.string().optional(),
      city: z.string().optional(),
      excludeWords: z.array(z.string()).optional(),
      rssUrls: z.array(z.string()).optional(),
    }),
  ]),
})

// Schema for batch creation
const BatchSourcesSchema = z.object({
  sources: z.array(SingleSourceSchema).min(1).max(20),
})

// Combined schema - either single source or batch
const CreateSourceSchema = z.union([
  SingleSourceSchema,
  BatchSourcesSchema,
])

// GET /api/trends/sources - Get all sources for the user
export async function GET() {
  try {
    const userId = await requireAuth()

    const sources = await prisma.trendSource.findMany({
      where: { userId },
      include: {
        _count: {
          select: { trends: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({
      success: true,
      data: sources,
    })
  } catch (error) {
    console.error('Error fetching trend sources:', error)

    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch sources' },
      { status: 500 }
    )
  }
}

// POST /api/trends/sources - Create source(s)
export async function POST(request: NextRequest) {
  try {
    const userId = await requireAuth()

    const body = await request.json()
    const validated = CreateSourceSchema.parse(body)

    // Check if this is a batch request
    if ('sources' in validated) {
      // Batch creation
      const sourcesToCreate = validated.sources.map((s) => ({
        name: s.name,
        type: s.type,
        config: s.config,
        userId,
      }))

      const created = await prisma.trendSource.createMany({
        data: sourcesToCreate,
      })

      return NextResponse.json({
        success: true,
        count: created.count,
        message: `Created ${created.count} sources`,
      })
    }

    // Single source creation
    const singleSource = validated as z.infer<typeof SingleSourceSchema>

    // Validate config matches type
    if (singleSource.type === 'brave_search') {
      if (!('keywords' in singleSource.config)) {
        return NextResponse.json(
          { success: false, error: 'Keywords required for Brave Search source' },
          { status: 400 }
        )
      }
    } else if (singleSource.type === 'rss') {
      if (!('url' in singleSource.config)) {
        return NextResponse.json(
          { success: false, error: 'URL required for RSS source' },
          { status: 400 }
        )
      }
    } else if (singleSource.type === 'telegram_channel') {
      if (!('username' in singleSource.config)) {
        return NextResponse.json(
          { success: false, error: 'Username required for Telegram channel source' },
          { status: 400 }
        )
      }
    } else if (singleSource.type === 'telegram_query') {
      if (!('channels' in singleSource.config) || !Array.isArray((singleSource.config as any).channels)) {
        return NextResponse.json(
          { success: false, error: 'Channels array required for Telegram query source' },
          { status: 400 }
        )
      }
    } else if (singleSource.type === 'news_query') {
      // news_query is valid as long as it has keywords or rssUrls
      const cfg = singleSource.config as any
      if ((!cfg.keywords || cfg.keywords.length === 0) && (!cfg.rssUrls || cfg.rssUrls.length === 0)) {
        return NextResponse.json(
          { success: false, error: 'News query requires keywords or RSS URLs' },
          { status: 400 }
        )
      }
    }

    const source = await prisma.trendSource.create({
      data: {
        name: singleSource.name,
        type: singleSource.type,
        config: singleSource.config,
        userId,
      },
    })

    return NextResponse.json({
      success: true,
      data: source,
    })
  } catch (error) {
    console.error('Error creating trend source:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid data', details: error.errors },
        { status: 400 }
      )
    }

    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create source' },
      { status: 500 }
    )
  }
}
