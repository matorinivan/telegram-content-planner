/**
 * Тестовый скрипт для проверки парсинга Telegram каналов
 * Запуск: npx tsx scripts/test-telegram-parser.ts
 */

const username = process.argv[2] || 'zuevichigor'
const cleanUsername = username.replace(/^@/, '').trim()
const url = `https://t.me/s/${cleanUsername}`

console.log(`\n🔍 Testing Telegram parser for @${cleanUsername}`)
console.log(`📡 Fetching: ${url}\n`)

async function main() {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    })

    if (!response.ok) {
      console.error(`❌ HTTP Error: ${response.status} ${response.statusText}`)
      return
    }

    const html = await response.text()
    console.log(`📄 Received ${html.length} bytes of HTML`)

    // Check for error indicators
    const isError = html.includes('tgme_page_icon_error') ||
                    html.includes("doesn't exist") ||
                    html.includes('Channel not found')

    if (isError) {
      console.log(`❌ Channel not found or private`)
      return
    }

    // Count key elements
    const bubbleCount = (html.match(/tgme_widget_message_bubble/g) || []).length
    const textDivCount = (html.match(/tgme_widget_message_text/g) || []).length
    const messageCount = (html.match(/tgme_widget_message /g) || []).length

    console.log(`\n📊 HTML Structure:`)
    console.log(`   - Message bubbles: ${bubbleCount}`)
    console.log(`   - Text divs: ${textDivCount}`)
    console.log(`   - Message wrappers: ${messageCount}`)

    // Try to parse messages
    const messageParts = html.split('tgme_widget_message_bubble')
    console.log(`\n📝 Parsing ${messageParts.length - 1} message parts...\n`)

    let successCount = 0

    for (let i = 1; i < Math.min(messageParts.length, 6); i++) {
      const messagePart = messageParts[i]
      console.log(`\n--- Message ${i} ---`)

      // Try multiple patterns for text extraction
      const patterns = [
        { name: 'Standard div', regex: /class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>\s*(?:<div class="tgme_widget_message_|<\/div>\s*<\/div>|$)/ },
        { name: 'Simple text div', regex: /tgme_widget_message_text[^>]*>([\s\S]*?)<\/div>/ },
        { name: 'JS message text', regex: /js-message_text[^>]*>([\s\S]*?)<\/div>/ },
        { name: 'Any message text', regex: /class="[^"]*message[^"]*text[^"]*"[^>]*>([\s\S]*?)<\/div>/i },
      ]

      let text = ''
      let matchedPattern = ''

      for (const { name, regex } of patterns) {
        const match = messagePart.match(regex)
        if (match && match[1]) {
          const cleaned = match[1]
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<[^>]+>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code)))
            .replace(/\s+/g, ' ')
            .trim()

          if (cleaned.length >= 10) {
            text = cleaned
            matchedPattern = name
            break
          }
        }
      }

      if (text) {
        successCount++
        console.log(`✅ Pattern: ${matchedPattern}`)
        console.log(`📝 Text (${text.length} chars): ${text.substring(0, 150)}${text.length > 150 ? '...' : ''}`)
      } else {
        console.log(`❌ No text found`)

        // Show what's in the message part for debugging
        const textDivMatch = messagePart.match(/tgme_widget_message_text/)
        if (textDivMatch) {
          // Extract around the text div for context
          const idx = messagePart.indexOf('tgme_widget_message_text')
          const context = messagePart.substring(idx, idx + 500)
          console.log(`🔍 Context around text div: ${context.substring(0, 300)}...`)
        }
      }

      // Extract datetime
      const timeMatch = messagePart.match(/datetime="([^"]+)"/)
      if (timeMatch) {
        console.log(`📅 Date: ${timeMatch[1]}`)
      }

      // Extract post link
      const linkMatch = messagePart.match(/data-post="([^"]+)"/)
      if (linkMatch) {
        console.log(`🔗 Post: https://t.me/${linkMatch[1]}`)
      }
    }

    console.log(`\n\n📊 Summary: ${successCount} out of ${Math.min(messageParts.length - 1, 5)} messages parsed successfully`)

    // If no success, show raw HTML sample
    if (successCount === 0 && messageParts.length > 1) {
      console.log(`\n\n🔍 Debug: First message part sample (first 2000 chars):`)
      console.log(messageParts[1].substring(0, 2000))
    }

  } catch (error) {
    console.error(`❌ Error:`, error)
  }
}

main()
