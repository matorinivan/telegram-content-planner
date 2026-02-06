#!/usr/bin/env node

/**
 * Development Scheduler
 *
 * This script runs during local development to automatically publish
 * scheduled posts every minute (similar to Vercel Cron in production).
 *
 * Usage: node scripts/dev-scheduler.js
 * Or add to package.json scripts and run: npm run scheduler
 */

const CHECK_INTERVAL = 60000 // 60 seconds (1 minute)
const API_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
const CRON_ENDPOINT = `${API_URL}/api/cron/publish-scheduled`

console.log('🚀 Development Scheduler Started')
console.log(`⏰ Checking for scheduled posts every ${CHECK_INTERVAL / 1000} seconds`)
console.log(`🔗 Endpoint: ${CRON_ENDPOINT}`)
console.log('---')

let isChecking = false

async function checkScheduledPosts() {
  if (isChecking) {
    console.log('⏭️  Skipping check - previous check still running')
    return
  }

  isChecking = true
  const timestamp = new Date().toLocaleTimeString('ru-RU')

  try {
    console.log(`[${timestamp}] 🔍 Checking for scheduled posts...`)

    const response = await fetch(CRON_ENDPOINT)
    const data = await response.json()

    if (response.ok) {
      const publishedCount = data.results?.filter(r => r.success).length || 0
      const failedCount = data.results?.filter(r => !r.success).length || 0

      if (publishedCount > 0 || failedCount > 0) {
        console.log(`[${timestamp}] ✅ Published: ${publishedCount}, ❌ Failed: ${failedCount}`)

        // Log details of published posts
        data.results?.forEach(result => {
          if (result.success) {
            console.log(`  └─ ✅ Post ${result.postId} → Telegram message ${result.telegramMessageId}`)
          } else {
            console.log(`  └─ ❌ Post ${result.postId} → Error: ${result.error}`)
          }
        })
      } else {
        console.log(`[${timestamp}] 📭 No posts to publish`)
      }
    } else {
      console.error(`[${timestamp}] ❌ Error: ${data.error || 'Unknown error'}`)
    }
  } catch (error) {
    console.error(`[${timestamp}] ❌ Failed to check scheduled posts:`, error.message)

    if (error.code === 'ECONNREFUSED') {
      console.error('  └─ Make sure the dev server is running on', API_URL)
    }
  } finally {
    isChecking = false
  }
}

// Run immediately on start
checkScheduledPosts()

// Then run every minute
setInterval(checkScheduledPosts, CHECK_INTERVAL)

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Scheduler stopped')
  process.exit(0)
})

process.on('SIGTERM', () => {
  console.log('\n👋 Scheduler stopped')
  process.exit(0)
})
