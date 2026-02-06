import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { PostStatus, MediaType } from '@/types'
import { requireAuth } from '@/lib/auth/session'

export async function GET(request: NextRequest) {
  try {
    // Get userId from session
    const userId = await requireAuth()

    const { searchParams } = new URL(request.url)
    const channelId = searchParams.get('channelId')
    const status = searchParams.get('status') as PostStatus | null
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const where: any = {
      userId, // Always filter by authenticated user
    }

    if (channelId) where.channelId = channelId
    if (status) where.status = status

    if (startDate || endDate) {
      where.scheduledAt = {}
      if (startDate) where.scheduledAt.gte = new Date(startDate)
      if (endDate) where.scheduledAt.lte = new Date(endDate)
    }

    const posts = await prisma.post.findMany({
      where,
      include: {
        channel: {
          select: {
            id: true,
            username: true,
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Convert BigInt to string for JSON serialization
    const postsWithStringIds = posts.map(post => ({
      ...post,
      telegramMsgId: post.telegramMsgId?.toString() || null,
      channel: {
        ...post.channel,
      },
    }))

    return NextResponse.json({
      success: true,
      data: postsWithStringIds,
    })
  } catch (error) {
    console.error('Error fetching posts:', error)

    // Handle authentication errors
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        {
          success: false,
          error: 'Authentication required',
        },
        { status: 401 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch posts',
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get userId from session
    const userId = await requireAuth()

    const body = await request.json()
    const {
      content,
      mediaUrl,
      mediaType,
      buttons,
      scheduledAt,
      status,
      channelId,
    } = body

    // Validate required fields
    if (!content || !channelId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: content, channelId',
        },
        { status: 400 }
      )
    }

    const post = await prisma.post.create({
      data: {
        content,
        mediaUrl: mediaUrl || null,
        mediaType: mediaType || null,
        buttons: buttons || null,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        status: status || 'DRAFT',
        channelId,
        userId,
      },
      include: {
        channel: {
          select: {
            id: true,
            username: true,
            title: true,
          },
        },
      },
    })

    // Convert BigInt to string
    const postWithStringIds = {
      ...post,
      telegramMsgId: post.telegramMsgId?.toString() || null,
    }

    return NextResponse.json({
      success: true,
      data: postWithStringIds,
    })
  } catch (error) {
    console.error('Error creating post:', error)

    // Handle authentication errors
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        {
          success: false,
          error: 'Authentication required',
        },
        { status: 401 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create post',
      },
      { status: 500 }
    )
  }
}
