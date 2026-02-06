import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Middleware runs in Edge Runtime - cannot use Prisma directly.
 * We only check for cookie presence here.
 * Full session validation (DB check, expiration, isActive) happens in API routes via requireAuth().
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Get session token from cookie
  const sessionToken = req.cookies.get('next-auth.session-token')?.value

  // No session token - redirect to home for pages, return 401 for API
  if (!sessionToken) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }
    return NextResponse.redirect(new URL('/?error=unauthorized', req.url))
  }

  // Cookie exists - allow request to proceed
  // Full session validation happens in API routes via requireAuth()
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/calendar/:path*',
    '/editor/:path*',
    '/channels/:path*',
    '/analytics/:path*',
    '/trends/:path*',
    '/api/posts/:path*',
    '/api/channels/:path*',
    '/api/analytics/:path*',
  ],
}
