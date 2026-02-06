import { PrismaClient } from '@prisma/client'
import { config } from 'dotenv'
import { resolve } from 'path'

config({ path: resolve(process.cwd(), '.env.local') })

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database with SQL...')

  try {
    // Execute raw SQL to insert test data
    await prisma.$executeRaw`
      -- Create test user
      INSERT INTO "User" (id, "telegramId", username, "firstName", "lastName", "createdAt", "updatedAt")
      VALUES ('user1', 123456789, 'testuser', 'Test', 'User', NOW(), NOW())
      ON CONFLICT (id) DO NOTHING;
    `

    await prisma.$executeRaw`
      -- Create test channel
      INSERT INTO "Channel" (id, "telegramId", username, title, description, "botToken", "userId", "createdAt", "updatedAt")
      VALUES ('channel1', 1234567890, '@test_channel', 'Тестовый канал', 'Канал для тестирования постов', 'test-bot-token', 'user1', NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title;
    `

    await prisma.$executeRaw`
      -- Draft post
      INSERT INTO "Post" (id, content, status, "channelId", "userId", "createdAt", "updatedAt")
      VALUES ('post1', '🎉 Первый тестовый пост!

Это черновик, который можно отредактировать.', 'DRAFT', 'channel1', 'user1', NOW(), NOW())
      ON CONFLICT (id) DO NOTHING;
    `

    await prisma.$executeRaw`
      -- Scheduled post
      INSERT INTO "Post" (id, content, status, "scheduledAt", "channelId", "userId", "createdAt", "updatedAt")
      VALUES ('post2', '📅 Запланированный пост на завтра', 'SCHEDULED', NOW() + INTERVAL '1 day', 'channel1', 'user1', NOW(), NOW())
      ON CONFLICT (id) DO NOTHING;
    `

    await prisma.$executeRaw`
      -- Published post
      INSERT INTO "Post" (id, content, status, "publishedAt", "telegramMsgId", "channelId", "userId", "createdAt", "updatedAt")
      VALUES ('post3', '✅ Опубликованный пост', 'PUBLISHED', NOW() - INTERVAL '1 day', 999, 'channel1', 'user1', NOW(), NOW())
      ON CONFLICT (id) DO NOTHING;
    `

    await prisma.$executeRaw`
      -- Post with buttons
      INSERT INTO "Post" (id, content, status, buttons, "channelId", "userId", "createdAt", "updatedAt")
      VALUES ('post4', '🔘 Пост с кнопками', 'DRAFT', '[[{"text":"🌐 Сайт","url":"https://example.com"}]]'::jsonb, 'channel1', 'user1', NOW(), NOW())
      ON CONFLICT (id) DO NOTHING;
    `

    await prisma.$executeRaw`
      -- Post with media
      INSERT INTO "Post" (id, content, "mediaUrl", "mediaType", status, "scheduledAt", "channelId", "userId", "createdAt", "updatedAt")
      VALUES ('post5', '🖼️ Пост с фото', 'https://picsum.photos/800/600', 'PHOTO', 'SCHEDULED', NOW() + INTERVAL '3 days', 'channel1', 'user1', NOW(), NOW())
      ON CONFLICT (id) DO NOTHING;
    `

    console.log('✅ Test data created successfully!')
  } catch (error) {
    console.error('❌ Error:', error)
    throw error
  }
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
