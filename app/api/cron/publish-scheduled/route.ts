import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendMessage, sendPhoto, sendVideo, formatPostForTelegram } from '@/lib/telegram'

export async function GET() {
  try {
    console.log('🔄 Checking for scheduled posts...')

    // Find all scheduled posts that should be published now
    const scheduledPosts = await prisma.post.findMany({
      where: {
        status: 'SCHEDULED',
        scheduledAt: {
          lte: new Date(), // Posts scheduled for now or earlier
        },
      },
      include: {
        channel: true,
      },
    })

    console.log(`📋 Found ${scheduledPosts.length} posts to publish`)

    const results = []

    for (const post of scheduledPosts) {
      try {
        console.log(`📤 Publishing post ${post.id} to channel ${post.channel.title}`)

        const botToken = post.channel.botToken
        const chatId = post.channel.telegramId
        const formatted = formatPostForTelegram(post as any)

        let telegramMessage

        // Send based on media type
        if (formatted.photo) {
          telegramMessage = await sendPhoto(
            botToken,
            chatId,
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
            chatId,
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
            chatId,
            formatted.text,
            {
              parse_mode: 'HTML',
              reply_markup: formatted.reply_markup,
            }
          )
        }

        // Update post status to PUBLISHED
        await prisma.post.update({
          where: { id: post.id },
          data: {
            status: 'PUBLISHED',
            publishedAt: new Date(),
            telegramMsgId: BigInt(telegramMessage.message_id),
          },
        })

        console.log(`✅ Post ${post.id} published successfully`)

        results.push({
          postId: post.id,
          success: true,
          telegramMessageId: telegramMessage.message_id,
        })
      } catch (error: any) {
        console.error(`❌ Failed to publish post ${post.id}:`, error)

        // Update post status to FAILED
        await prisma.post.update({
          where: { id: post.id },
          data: {
            status: 'FAILED',
          },
        })

        results.push({
          postId: post.id,
          success: false,
          error: error.message,
        })
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${scheduledPosts.length} scheduled posts`,
      results,
    })
  } catch (error: any) {
    console.error('Error in scheduled publishing:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to process scheduled posts',
      },
      { status: 500 }
    )
  }
}
