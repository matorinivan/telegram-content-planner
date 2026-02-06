import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyTelegramAuth } from '@/lib/auth/telegram'
import crypto from 'crypto'

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams

    // Extract Telegram auth data from query params
    const authData: Record<string, string> = {}
    searchParams.forEach((value, key) => {
      authData[key] = value
    })

    console.log('📱 Telegram auth attempt:', {
      id: authData.id,
      username: authData.username,
      first_name: authData.first_name,
    })

    // Verify HMAC signature
    if (!verifyTelegramAuth(authData, BOT_TOKEN)) {
      console.error('❌ Invalid Telegram signature')
      return NextResponse.json(
        { error: 'Invalid Telegram authentication data' },
        { status: 401 }
      )
    }

    const {
      id,
      first_name,
      last_name,
      username,
      photo_url,
      auth_date
    } = authData

    // Check auth timestamp is recent (within 5 minutes)
    const authTimestamp = parseInt(auth_date)
    const now = Math.floor(Date.now() / 1000)
    if (now - authTimestamp > 300) {
      console.error('❌ Authentication expired')
      return NextResponse.json(
        { error: 'Authentication expired. Please try again.' },
        { status: 401 }
      )
    }

    // Convert Telegram ID to BigInt for database
    const telegramIdBigInt = BigInt(id)

    // Find existing user by Telegram ID
    let user = await prisma.user.findUnique({
      where: { telegramId: telegramIdBigInt }
    })

    if (!user) {
      // Create new user (FIRST TIME LOGIN)
      console.log('🆕 Creating new user...')

      user = await prisma.user.create({
        data: {
          telegramId: telegramIdBigInt,
          username: username || null,
          firstName: first_name,
          lastName: last_name || null,
          photoUrl: photo_url || null,
          role: 'USER',
          isActive: true,
        }
      })

      console.log('✅ New user created:', {
        id: user.id,
        telegramId: user.telegramId?.toString(),
        username: user.username,
      })
    } else {
      // Update existing user data (refresh info from Telegram)
      console.log('🔄 Updating existing user...')

      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          username: username || user.username,
          firstName: first_name,
          lastName: last_name || user.lastName,
          photoUrl: photo_url || user.photoUrl,
          lastLoginAt: new Date(),
        }
      })

      console.log('✅ Existing user updated:', {
        id: user.id,
        telegramId: user.telegramId?.toString(),
        username: user.username,
      })
    }

    // Create session
    const sessionToken = crypto.randomBytes(32).toString('hex')
    const expires = new Date()
    expires.setDate(expires.getDate() + 30) // 30 days

    await prisma.session.create({
      data: {
        sessionToken,
        userId: user.id,
        expires,
      }
    })

    console.log('✅ Session created:', {
      userId: user.id,
      expires: expires.toISOString(),
    })

    // Set session cookie and redirect to calendar
    // Use forwarded host when behind proxy (Cloudflare tunnel, etc.)
    const forwardedHost = req.headers.get('x-forwarded-host')
    const host = forwardedHost || req.headers.get('host') || 'localhost:3000'
    const protocol = req.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https')
    const redirectUrl = `${protocol}://${host}/calendar`

    const response = NextResponse.redirect(redirectUrl)

    response.cookies.set('next-auth.session-token', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires,
      path: '/',
    })

    console.log('🎉 Telegram auth successful, redirecting to /calendar')

    return response
  } catch (error) {
    console.error('❌ Telegram auth error:', error)

    return NextResponse.json(
      {
        error: 'Authentication failed',
        details: process.env.NODE_ENV === 'development'
          ? error instanceof Error ? error.message : String(error)
          : undefined,
      },
      { status: 500 }
    )
  }
}
