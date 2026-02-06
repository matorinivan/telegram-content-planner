import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

/**
 * Get userId from session cookie
 * Returns null if no valid session found
 */
export async function getUserIdFromSession(): Promise<string | null> {
  try {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get('next-auth.session-token')?.value

    if (!sessionToken) {
      return null
    }

    // Find session in database
    const session = await prisma.session.findUnique({
      where: { sessionToken },
      select: {
        userId: true,
        expires: true,
      },
    })

    if (!session) {
      return null
    }

    // Check if session expired
    if (session.expires < new Date()) {
      // Clean up expired session
      await prisma.session.delete({ where: { sessionToken } })
      return null
    }

    return session.userId
  } catch (error) {
    console.error('Error getting userId from session:', error)
    return null
  }
}

/**
 * Require authentication - throws error if not authenticated
 * Use in API routes to enforce authentication
 */
export async function requireAuth(): Promise<string> {
  const userId = await getUserIdFromSession()

  if (!userId) {
    throw new Error('Unauthorized')
  }

  return userId
}

/**
 * Get full session data including user info
 */
export async function getSession() {
  try {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get('next-auth.session-token')?.value

    if (!sessionToken) {
      return null
    }

    const session = await prisma.session.findUnique({
      where: { sessionToken },
      include: {
        user: {
          select: {
            id: true,
            telegramId: true,
            username: true,
            firstName: true,
            lastName: true,
            photoUrl: true,
            role: true,
            isActive: true,
          },
        },
      },
    })

    if (!session) {
      return null
    }

    // Check if expired
    if (session.expires < new Date()) {
      await prisma.session.delete({ where: { sessionToken } })
      return null
    }

    return session
  } catch (error) {
    console.error('Error getting session:', error)
    return null
  }
}
