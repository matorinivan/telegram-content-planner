import { PrismaClient } from '@prisma/client'
import { config } from 'dotenv'
import { resolve } from 'path'

// Load environment variables from .env.local
config({ path: resolve(process.cwd(), '.env.local') })

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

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
  console.log('✅ User created:', user.username)

  // Create test channel
  const channel = await prisma.channel.upsert({
    where: { id: 'channel1' },
    update: {},
    create: {
      id: 'channel1',
      telegramId: BigInt(-1001234567890),
      username: '@test_channel',
      title: 'Тестовый канал',
      description: 'Канал для тестирования постов',
      botToken: 'test-bot-token', // Замените на реальный токен позже
      userId: user.id,
    },
  })
  console.log('✅ Channel created:', channel.title)

  // Create test posts with different dates
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const nextWeek = new Date(today)
  nextWeek.setDate(nextWeek.getDate() + 7)

  const posts = await Promise.all([
    // Draft post
    prisma.post.create({
      data: {
        content: '🎉 Первый тестовый пост!\n\nЭто черновик, который можно отредактировать.',
        status: 'DRAFT',
        channelId: channel.id,
        userId: user.id,
      },
    }),

    // Scheduled for tomorrow
    prisma.post.create({
      data: {
        content: '📅 Запланированный пост на завтра\n\nЭтот пост опубликуется автоматически.',
        status: 'SCHEDULED',
        scheduledAt: tomorrow,
        channelId: channel.id,
        userId: user.id,
      },
    }),

    // Scheduled for next week with media
    prisma.post.create({
      data: {
        content: '🖼️ Пост с изображением на следующей неделе',
        mediaUrl: 'https://picsum.photos/800/600',
        mediaType: 'PHOTO',
        status: 'SCHEDULED',
        scheduledAt: nextWeek,
        channelId: channel.id,
        userId: user.id,
      },
    }),

    // Published post
    prisma.post.create({
      data: {
        content: '✅ Уже опубликованный пост\n\nЭтот пост был успешно опубликован.',
        status: 'PUBLISHED',
        publishedAt: new Date(today.getTime() - 24 * 60 * 60 * 1000), // Yesterday
        telegramMsgId: BigInt(999),
        channelId: channel.id,
        userId: user.id,
      },
    }),

    // Draft with buttons
    prisma.post.create({
      data: {
        content: '🔘 Пост с кнопками\n\nНажмите на кнопку ниже!',
        status: 'DRAFT',
        buttons: [
          [
            { text: '🌐 Перейти на сайт', url: 'https://example.com' },
            { text: '📱 Telegram', url: 'https://t.me/test' },
          ],
        ],
        channelId: channel.id,
        userId: user.id,
      },
    }),

    // More scheduled posts for calendar
    prisma.post.create({
      data: {
        content: '🌅 Утренний пост',
        status: 'SCHEDULED',
        scheduledAt: new Date(tomorrow.setHours(8, 0, 0)),
        channelId: channel.id,
        userId: user.id,
      },
    }),

    prisma.post.create({
      data: {
        content: '🌆 Вечерний пост',
        status: 'SCHEDULED',
        scheduledAt: new Date(tomorrow.setHours(20, 0, 0)),
        channelId: channel.id,
        userId: user.id,
      },
    }),
  ])

  console.log(`✅ Created ${posts.length} test posts`)
  console.log('\n🎉 Seeding completed!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
