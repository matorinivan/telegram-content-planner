import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'

export async function GET(request: NextRequest) {
  try {
    // Get userId from session
    const userId = await requireAuth()

    const channels = await prisma.channel.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Convert BigInt to string and remove sensitive data
    const channelsWithStringIds = channels.map(({ botToken, ...channel }) => ({
      ...channel,
      telegramId: channel.telegramId.toString(),
    }))

    return NextResponse.json({
      success: true,
      data: channelsWithStringIds,
    })
  } catch (error) {
    console.error('Error fetching channels:', error)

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
        error: 'Failed to fetch channels',
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get userId from session
    const userId = await requireAuth()

    // Use shared bot token from environment
    const sharedBotToken = process.env.TELEGRAM_BOT_TOKEN
    if (!sharedBotToken) {
      return NextResponse.json(
        {
          success: false,
          error: 'Bot token not configured',
        },
        { status: 500 }
      )
    }

    const body = await request.json()
    const {
      telegramId,
      username,
      title,
      description,
      photoUrl,
    } = body

    // Validate required fields
    if (!telegramId || !username || !title) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: telegramId, username, title',
        },
        { status: 400 }
      )
    }

    // Use shared bot token for all channels
    const channel = await prisma.channel.create({
      data: {
        telegramId: BigInt(telegramId),
        username,
        title,
        description: description || null,
        photoUrl: photoUrl || null,
        botToken: sharedBotToken,
        userId,
      },
    })

    // Convert BigInt to string and remove sensitive data
    const { botToken: _, ...channelWithoutToken } = channel
    const channelWithStringId = {
      ...channelWithoutToken,
      telegramId: channel.telegramId.toString(),
    }

    return NextResponse.json({
      success: true,
      data: channelWithStringId,
    })
  } catch (error) {
    console.error('Error creating channel:', error)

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
        error: 'Failed to create channel',
      },
      { status: 500 }
    )
  }
}
