import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    // Create test user
    const user = await prisma.user.upsert({
      where: { id: 'user1' },
      update: {},
      create: {
        id: 'user1',
        telegramId: BigInt(123456789),
        username: 'testuser',
        firstName: 'Test',
        lastName: 'User',
      },
    })

    // Create test channel with the bot token and real channel data
    const channel = await prisma.channel.upsert({
      where: { id: 'channel1' },
      update: {
        telegramId: BigInt(-1003736249118),
        username: '@planner_laba',
        title: 'Planner',
        botToken: '8530107369:AAG4oFCL-RDa_8jV0rAIakpjivapiZylwJ4',
      },
      create: {
        id: 'channel1',
        telegramId: BigInt(-1003736249118),
        username: '@planner_laba',
        title: 'Planner',
        description: 'Канал для тестирования автопостинга',
        botToken: '8530107369:AAG4oFCL-RDa_8jV0rAIakpjivapiZylwJ4',
        userId: user.id,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        user: {
          ...user,
          telegramId: user.telegramId.toString(),
        },
        channel: {
          ...channel,
          telegramId: channel.telegramId.toString(),
        },
      },
    })
  } catch (error: any) {
    console.error('Error seeding:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to seed data',
      },
      { status: 500 }
    )
  }
}
