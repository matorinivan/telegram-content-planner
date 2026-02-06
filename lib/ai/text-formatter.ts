/**
 * Text formatting utilities for AI-generated content
 * Ensures proper HTML formatting for Telegram posts
 */

/**
 * Converts AI-generated text to proper Telegram HTML format
 * Handles Markdown to HTML conversion and ensures proper paragraph spacing
 */
export function formatAiTextForTelegram(text: string): string {
  if (!text) return ''

  let formatted = text

  // Convert Markdown to HTML
  formatted = formatted
    // **bold** → <strong>bold</strong>
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    // *italic* → <em>italic</em>
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    // `code` → <code>code</code>
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // [text](url) → <a href="url">text</a>
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')

  // Remove extra spaces between tags
  formatted = formatted.replace(/>\s+</g, '><')

  // Process lines and create proper paragraphs
  const lines = formatted.split('\n')
  const paragraphs: string[] = []
  let currentParagraph = ''

  for (let line of lines) {
    line = line.trim()

    if (line === '') {
      // Empty line - end current paragraph
      if (currentParagraph) {
        paragraphs.push(currentParagraph)
        currentParagraph = ''
      }
    } else {
      // Non-empty line
      if (currentParagraph) {
        // Add to current paragraph with space
        currentParagraph += ' ' + line
      } else {
        // Start new paragraph
        currentParagraph = line
      }
    }
  }

  // Don't forget the last paragraph
  if (currentParagraph) {
    paragraphs.push(currentParagraph)
  }

  // Wrap each paragraph in <p> tags for TipTap
  formatted = paragraphs.map(p => `<p>${p}</p>`).join('')

  return formatted
}

/**
 * Ensures the first line is wrapped in <strong> tags (heading)
 */
export function ensureBoldHeading(text: string): string {
  if (!text) return ''

  const lines = text.split('\n')
  if (lines.length === 0) return text

  const firstLine = lines[0].trim()

  // If first line doesn't have <strong>, wrap it
  if (!firstLine.includes('<strong>') && firstLine.length > 0) {
    lines[0] = `<strong>${firstLine}</strong>`
  }

  return lines.join('\n')
}

/**
 * Complete formatting pipeline for AI-generated text
 * 1. Convert Markdown to HTML
 * 2. Format paragraphs
 * 3. Ensure bold heading
 */
export function formatAiGeneratedText(text: string): string {
  let formatted = formatAiTextForTelegram(text)
  formatted = ensureBoldHeading(formatted)
  return formatted
}
