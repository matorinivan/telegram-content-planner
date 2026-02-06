import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const post = await prisma.post.findUnique({
      where: { id },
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

    if (!post) {
      return NextResponse.json(
        {
          success: false,
          error: 'Post not found',
        },
        { status: 404 }
      )
    }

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
    console.error('Error fetching post:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch post',
      },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const {
      content,
      mediaUrl,
      mediaType,
      buttons,
      scheduledAt,
      status,
      publishedAt,
      telegramMsgId,
    } = body

    const updateData: any = {}

    if (content !== undefined) updateData.content = content
    if (mediaUrl !== undefined) updateData.mediaUrl = mediaUrl
    if (mediaType !== undefined) updateData.mediaType = mediaType
    if (buttons !== undefined) updateData.buttons = buttons
    if (scheduledAt !== undefined)
      updateData.scheduledAt = scheduledAt ? new Date(scheduledAt) : null
    if (status !== undefined) updateData.status = status
    if (publishedAt !== undefined)
      updateData.publishedAt = publishedAt ? new Date(publishedAt) : null
    if (telegramMsgId !== undefined)
      updateData.telegramMsgId = telegramMsgId ? BigInt(telegramMsgId) : null

    const post = await prisma.post.update({
      where: { id },
      data: updateData,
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
    console.error('Error updating post:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update post',
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.post.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Post deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting post:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete post',
      },
      { status: 500 }
    )
  }
}
