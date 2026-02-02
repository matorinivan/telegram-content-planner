import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  sendMessage,
  sendPhoto,
  sendVideo,
  formatPostForTelegram,
} from '@/lib/telegram'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { postId } = body

    if (!postId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required field: postId',
        },
        { status: 400 }
      )
    }

    // Get post from database
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        channel: true,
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

    // Get channel and bot token
    const channel = post.channel
    const botToken = channel.botToken // TODO: decrypt if encrypted

    // Format post for Telegram
    const formatted = formatPostForTelegram(post as any)

    let telegramMessage

    try {
      // Send to Telegram based on media type
      if (formatted.photo) {
        telegramMessage = await sendPhoto(
          botToken,
          channel.telegramId,
          formatted.photo,
          formatted.text,
          {
            parse_mode: 'HTML',
            reply_markup: formatted.reply_markup,
          }
        )
      } else if (formatted.video) {
        telegramMessage = await sendVideo(
          botToken,
          channel.telegramId,
          formatted.video,
          formatted.text,
          {
            parse_mode: 'HTML',
            reply_markup: formatted.reply_markup,
          }
        )
      } else {
        telegramMessage = await sendMessage(
          botToken,
          channel.telegramId,
          formatted.text,
          {
            parse_mode: 'HTML',
            reply_markup: formatted.reply_markup,
          }
        )
      }

      // Update post status to PUBLISHED
      await prisma.post.update({
        where: { id: postId },
        data: {
          status: 'PUBLISHED',
          publishedAt: new Date(),
          telegramMsgId: BigInt(telegramMessage.message_id),
        },
      })

      return NextResponse.json({
        success: true,
        message: 'Post published successfully',
        data: {
          telegramMessageId: telegramMessage.message_id,
        },
      })
    } catch (telegramError: any) {
      // Update post status to FAILED
      await prisma.post.update({
        where: { id: postId },
        data: {
          status: 'FAILED',
        },
      })

      return NextResponse.json(
        {
          success: false,
          error: `Failed to publish to Telegram: ${telegramError.message}`,
        },
        { status: 500 }
      )
    }
  } catch (error: any) {
    console.error('Error publishing post:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to publish post',
      },
      { status: 500 }
    )
  }
}
