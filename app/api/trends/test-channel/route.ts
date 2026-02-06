import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/session'

// GET /api/trends/test-channel?username=zuevichigor - Test parsing a specific channel
export async function GET(request: NextRequest) {
  try {
    await requireAuth()

    const username = request.nextUrl.searchParams.get('username')
    if (!username) {
      return NextResponse.json({ error: 'Username required' }, { status: 400 })
    }

    const cleanUsername = username.replace(/^@/, '').trim()
    const url = `https://t.me/s/${cleanUsername}`

    console.log(`[Test] Fetching channel: ${url}`)

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    })

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        url,
      })
    }

    const html = await response.text()

    // Check for error indicators
    const isError = html.includes('tgme_page_icon_error') ||
                    html.includes("doesn't exist") ||
                    html.includes('Channel not found')

    if (isError) {
      return NextResponse.json({
        success: false,
        error: 'Channel not found or private',
        url,
      })
    }

    // Count message bubbles
    const bubbleCount = (html.match(/tgme_widget_message_bubble/g) || []).length

    // Count message text divs
    const textDivCount = (html.match(/tgme_widget_message_text/g) || []).length

    // Try to extract some posts
    const posts: any[] = []
    const messageParts = html.split('tgme_widget_message_bubble')

    for (let i = 1; i < Math.min(messageParts.length, 6); i++) {
      const messagePart = messageParts[i]

      // Try multiple regex patterns for text extraction
      let text = ''

      // Pattern 1: Standard text div
      const textMatch1 = messagePart.match(/class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/)
      if (textMatch1) {
        text = textMatch1[1]
      }

      // Pattern 2: JS-escaped content
      if (!text) {
        const textMatch2 = messagePart.match(/js-message_text[^>]*>([\s\S]*?)<\/div>/)
        if (textMatch2) {
          text = textMatch2[1]
        }
      }

      // Clean text
      text = text
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code)))
        .trim()

      // Extract datetime
      const timeMatch = messagePart.match(/datetime="([^"]+)"/)
      const datetime = timeMatch ? timeMatch[1] : null

      // Extract post link
      const linkMatch = messagePart.match(/data-post="([^"]+)"/)
      const postId = linkMatch ? linkMatch[1] : null

      posts.push({
        index: i,
        hasText: text.length > 0,
        textLength: text.length,
        textPreview: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
        datetime,
        postId,
      })
    }

    return NextResponse.json({
      success: true,
      url,
      htmlLength: html.length,
      bubbleCount,
      textDivCount,
      parsedPosts: posts,
      // Include a sample of the HTML for debugging
      htmlSample: html.substring(0, 2000),
    })
  } catch (error) {
    console.error('[Test] Error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 })
  }
}
