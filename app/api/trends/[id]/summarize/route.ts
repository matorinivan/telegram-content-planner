import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import { summarizeTrend, detectTrendCategory } from '@/lib/ai/trends'

// POST /api/trends/[id]/summarize - Generate AI summary for a trend
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireAuth()
    const { id } = await params

    // Get the trend and verify ownership
    const trend = await prisma.trend.findUnique({
      where: { id },
      include: {
        source: {
          select: { userId: true },
        },
      },
    })

    if (!trend) {
      return NextResponse.json(
        { success: false, error: 'Trend not found' },
        { status: 404 }
      )
    }

    if (trend.source.userId !== userId) {
      return NextResponse.json(
        { success: false, error: 'Access denied' },
        { status: 403 }
      )
    }

    // If already has summary, return it
    if (trend.summary) {
      return NextResponse.json({
        success: true,
        data: {
          summary: trend.summary,
          category: trend.category,
          cached: true,
        },
      })
    }

    // Generate summary and category in parallel
    const [summary, category] = await Promise.all([
      summarizeTrend({
        title: trend.title,
        description: trend.description || '',
        url: trend.url,
      }),
      trend.category
        ? Promise.resolve(trend.category)
        : detectTrendCategory({
            title: trend.title,
            description: trend.description || '',
          }),
    ])

    // Update trend with summary and category
    await prisma.trend.update({
      where: { id },
      data: {
        summary,
        category,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        summary,
        category,
        cached: false,
      },
    })
  } catch (error) {
    console.error('Error summarizing trend:', error)

    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to summarize trend' },
      { status: 500 }
    )
  }
}
