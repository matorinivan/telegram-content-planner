import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'userId parameter is required',
        },
        { status: 400 }
      )
    }

    const channels = await prisma.channel.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Convert BigInt to string for JSON serialization
    const channelsWithStringIds = channels.map(channel => ({
      ...channel,
      telegramId: channel.telegramId.toString(),
    }))

    return NextResponse.json({
      success: true,
      data: channelsWithStringIds,
    })
  } catch (error) {
    console.error('Error fetching channels:', error)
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
    const body = await request.json()
    const {
      telegramId,
      username,
      title,
      description,
      photoUrl,
      botToken,
      userId,
    } = body

    // Validate required fields
    if (!telegramId || !username || !title || !botToken || !userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: telegramId, username, title, botToken, userId',
        },
        { status: 400 }
      )
    }

    // TODO: Encrypt botToken before saving
    const channel = await prisma.channel.create({
      data: {
        telegramId: BigInt(telegramId),
        username,
        title,
        description: description || null,
        photoUrl: photoUrl || null,
        botToken, // TODO: encrypt this
        userId,
      },
    })

    // Convert BigInt to string
    const channelWithStringId = {
      ...channel,
      telegramId: channel.telegramId.toString(),
    }

    return NextResponse.json({
      success: true,
      data: channelWithStringId,
    })
  } catch (error) {
    console.error('Error creating channel:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create channel',
      },
      { status: 500 }
    )
  }
}
