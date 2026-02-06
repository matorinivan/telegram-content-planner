import { NextResponse } from 'next/server'

// Simple in-memory scheduler for development
let schedulerInterval: NodeJS.Timeout | null = null

export async function POST() {
  if (schedulerInterval) {
    return NextResponse.json({
      success: false,
      message: 'Scheduler is already running',
    })
  }

  // Check for scheduled posts every minute
  schedulerInterval = setInterval(async () => {
    try {
      console.log('⏰ Checking for scheduled posts...')
      const response = await fetch('http://localhost:3000/api/cron/publish-scheduled')
      const data = await response.json()
      console.log('✅ Scheduler check complete:', data)
    } catch (error) {
      console.error('❌ Scheduler error:', error)
    }
  }, 60000) // Every 60 seconds

  return NextResponse.json({
    success: true,
    message: 'Scheduler started - checking every minute',
  })
}

export async function DELETE() {
  if (schedulerInterval) {
    clearInterval(schedulerInterval)
    schedulerInterval = null
    return NextResponse.json({
      success: true,
      message: 'Scheduler stopped',
    })
  }

  return NextResponse.json({
    success: false,
    message: 'Scheduler is not running',
  })
}

export async function GET() {
  return NextResponse.json({
    success: true,
    isRunning: schedulerInterval !== null,
    message: schedulerInterval
      ? 'Scheduler is running'
      : 'Scheduler is not running',
  })
}
