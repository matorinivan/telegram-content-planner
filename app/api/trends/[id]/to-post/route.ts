import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import { generatePostFromTrend, summarizeTrend } from '@/lib/ai/trends'
import { z } from 'zod'

const ToPostSchema = z.object({
  channelId: z.string().optional(),
  style: z.string().optional().default('informative'),
  includeLink: z.boolean().optional().default(true),
  saveAsPost: z.boolean().optional().default(false),
  scheduledAt: z.string().optional(),
})

// POST /api/trends/[id]/to-post - Generate a post from a trend
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireAuth()
    const { id } = await params
    const body = await request.json()

    const validated = ToPostSchema.parse(body)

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

    // Get summary if not exists
    let summary = trend.summary
    if (!summary) {
      summary = await summarizeTrend({
        title: trend.title,
        description: trend.description || '',
        url: trend.url,
      })

      // Save summary to trend
      await prisma.trend.update({
        where: { id },
        data: { summary },
      })
    }

    // Generate post content
    let content = await generatePostFromTrend(
      {
        title: trend.title,
        description: trend.description || '',
        summary,
      },
      {
        style: validated.style,
      }
    )

    // Add link if requested (plain text URL - will be converted to link by Telegram)
    if (validated.includeLink && trend.url) {
      content += `\n\n🔗 Источник: ${trend.url}`
    }

    // If saveAsPost is true and channelId provided, create a draft post
    let post = null
    if (validated.saveAsPost && validated.channelId) {
      // Verify channel ownership
      const channel = await prisma.channel.findUnique({
        where: { id: validated.channelId },
      })

      if (!channel || channel.userId !== userId) {
        return NextResponse.json(
          { success: false, error: 'Channel not found or access denied' },
          { status: 403 }
        )
      }

      post = await prisma.post.create({
        data: {
          content,
          mediaUrl: trend.imageUrl,
          mediaType: trend.imageUrl ? 'PHOTO' : null,
          status: validated.scheduledAt ? 'SCHEDULED' : 'DRAFT',
          scheduledAt: validated.scheduledAt
            ? new Date(validated.scheduledAt)
            : null,
          channelId: validated.channelId,
          userId,
        },
      })

      // Mark trend as used
      await prisma.trend.update({
        where: { id },
        data: { isUsed: true },
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        content,
        imageUrl: trend.imageUrl,
        sourceUrl: trend.url,
        post: post
          ? {
              id: post.id,
              status: post.status,
            }
          : null,
      },
    })
  } catch (error) {
    console.error('Error generating post from trend:', error)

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
      { success: false, error: 'Failed to generate post' },
      { status: 500 }
    )
  }
}
