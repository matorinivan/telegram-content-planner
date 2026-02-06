import { Post, InlineButton } from '@/types'

const TELEGRAM_API_URL = 'https://api.telegram.org'

// Telegram API types
export interface TelegramMessage {
  message_id: number
  chat: TelegramChat
  date: number
  text?: string
  photo?: TelegramPhotoSize[]
  video?: TelegramVideo
  caption?: string
}

export interface TelegramChat {
  id: number
  type: string
  title?: string
  username?: string
  photo?: TelegramChatPhoto
}

export interface TelegramChatPhoto {
  small_file_id: string
  big_file_id: string
}

export interface TelegramPhotoSize {
  file_id: string
  file_unique_id: string
  width: number
  height: number
  file_size?: number
}

export interface TelegramVideo {
  file_id: string
  file_unique_id: string
  width: number
  height: number
  duration: number
  file_size?: number
}

export interface TelegramChatMember {
  user: TelegramUser
  status: string
  can_post_messages?: boolean
  can_edit_messages?: boolean
}

export interface TelegramUser {
  id: number
  is_bot: boolean
  first_name: string
  username?: string
}

export interface InlineKeyboardMarkup {
  inline_keyboard: InlineKeyboardButton[][]
}

export interface InlineKeyboardButton {
  text: string
  url?: string
  callback_data?: string
}

/**
 * Send a text message to a Telegram chat
 */
export async function sendMessage(
  botToken: string,
  chatId: string | bigint,
  text: string,
  options?: {
    parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2'
    reply_markup?: InlineKeyboardMarkup
  }
): Promise<TelegramMessage> {
  const response = await fetch(
    `${TELEGRAM_API_URL}/bot${botToken}/sendMessage`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId.toString(),
        text,
        parse_mode: options?.parse_mode || 'HTML',
        reply_markup: options?.reply_markup,
      }),
    }
  )

  const data = await response.json()

  if (!data.ok) {
    throw new Error(
      `Telegram API error: ${data.description || 'Unknown error'}`
    )
  }

  return data.result
}

/**
 * Send a photo with caption to a Telegram chat
 * Supports both URL and base64 data URLs
 */
export async function sendPhoto(
  botToken: string,
  chatId: string | bigint,
  photoUrl: string,
  caption?: string,
  options?: {
    parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2'
    reply_markup?: InlineKeyboardMarkup
  }
): Promise<TelegramMessage> {
  let response: Response

  // Check if it's a base64 data URL - use FormData for large images
  if (photoUrl.startsWith('data:')) {
    // Extract base64 data and convert to Buffer
    const matches = photoUrl.match(/^data:image\/(\w+);base64,(.+)$/)
    if (!matches) {
      throw new Error('Invalid base64 image format')
    }

    const imageType = matches[1] // png, jpeg, etc.
    const base64Data = matches[2]
    const buffer = Buffer.from(base64Data, 'base64')

    // Create FormData with the image as a file
    const formData = new FormData()
    formData.append('chat_id', chatId.toString())
    formData.append('photo', new Blob([buffer], { type: `image/${imageType}` }), `image.${imageType}`)
    if (caption) {
      formData.append('caption', caption)
    }
    formData.append('parse_mode', options?.parse_mode || 'HTML')
    if (options?.reply_markup) {
      formData.append('reply_markup', JSON.stringify(options.reply_markup))
    }

    response = await fetch(
      `${TELEGRAM_API_URL}/bot${botToken}/sendPhoto`,
      {
        method: 'POST',
        body: formData,
      }
    )
  } else {
    // Regular URL - use JSON body
    response = await fetch(
      `${TELEGRAM_API_URL}/bot${botToken}/sendPhoto`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId.toString(),
          photo: photoUrl,
          caption: caption || '',
          parse_mode: options?.parse_mode || 'HTML',
          reply_markup: options?.reply_markup,
        }),
      }
    )
  }

  const data = await response.json()

  if (!data.ok) {
    throw new Error(
      `Telegram API error: ${data.description || 'Unknown error'}`
    )
  }

  return data.result
}

/**
 * Send a video with caption to a Telegram chat
 */
export async function sendVideo(
  botToken: string,
  chatId: string | bigint,
  videoUrl: string,
  caption?: string,
  options?: {
    parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2'
    reply_markup?: InlineKeyboardMarkup
  }
): Promise<TelegramMessage> {
  const response = await fetch(
    `${TELEGRAM_API_URL}/bot${botToken}/sendVideo`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId.toString(),
        video: videoUrl,
        caption: caption || '',
        parse_mode: options?.parse_mode || 'HTML',
        reply_markup: options?.reply_markup,
      }),
    }
  )

  const data = await response.json()

  if (!data.ok) {
    throw new Error(
      `Telegram API error: ${data.description || 'Unknown error'}`
    )
  }

  return data.result
}

/**
 * Get information about a chat
 */
export async function getChat(
  botToken: string,
  chatId: string | bigint
): Promise<TelegramChat> {
  const response = await fetch(
    `${TELEGRAM_API_URL}/bot${botToken}/getChat?chat_id=${chatId.toString()}`
  )

  const data = await response.json()

  if (!data.ok) {
    throw new Error(
      `Telegram API error: ${data.description || 'Unknown error'}`
    )
  }

  return data.result
}

/**
 * Get information about a chat member
 */
export async function getChatMember(
  botToken: string,
  chatId: string | bigint,
  userId: number
): Promise<TelegramChatMember> {
  const response = await fetch(
    `${TELEGRAM_API_URL}/bot${botToken}/getChatMember?chat_id=${chatId.toString()}&user_id=${userId}`
  )

  const data = await response.json()

  if (!data.ok) {
    throw new Error(
      `Telegram API error: ${data.description || 'Unknown error'}`
    )
  }

  return data.result
}

/**
 * Get bot information
 */
export async function getMe(botToken: string): Promise<TelegramUser> {
  const response = await fetch(
    `${TELEGRAM_API_URL}/bot${botToken}/getMe`
  )

  const data = await response.json()

  if (!data.ok) {
    throw new Error(
      `Telegram API error: ${data.description || 'Unknown error'}`
    )
  }

  return data.result
}

/**
 * Convert HTML from TipTap editor to Telegram-compatible HTML
 * Telegram only supports: <b>, <strong>, <i>, <em>, <u>, <ins>, <s>, <strike>, <del>, <code>, <pre>, <a>
 */
export function convertHtmlToTelegramFormat(html: string): string {
  if (!html) return ''

  let text = html

  // Convert <p> tags to double newlines (paragraph breaks)
  text = text.replace(/<p[^>]*>/gi, '')
  text = text.replace(/<\/p>/gi, '\n\n')

  // Convert <br> to single newline
  text = text.replace(/<br\s*\/?>/gi, '\n')

  // Remove unsupported block elements but keep their content
  text = text.replace(/<\/?div[^>]*>/gi, '')
  text = text.replace(/<\/?span[^>]*>/gi, '')
  text = text.replace(/<\/?h[1-6][^>]*>/gi, '')

  // Convert lists to plain text with bullets/numbers
  text = text.replace(/<ul[^>]*>/gi, '')
  text = text.replace(/<\/ul>/gi, '\n')
  text = text.replace(/<ol[^>]*>/gi, '')
  text = text.replace(/<\/ol>/gi, '\n')
  text = text.replace(/<li[^>]*>/gi, '• ')
  text = text.replace(/<\/li>/gi, '\n')

  // Remove any remaining unsupported tags except the ones Telegram supports
  // Keep: b, strong, i, em, u, ins, s, strike, del, code, pre, a
  text = text.replace(/<(?!\/?(?:b|strong|i|em|u|ins|s|strike|del|code|pre|a)\b)[^>]+>/gi, '')

  // Clean up multiple consecutive newlines (max 2)
  text = text.replace(/\n{3,}/g, '\n\n')

  // Trim whitespace
  text = text.trim()

  return text
}

/**
 * Format a Post object for sending to Telegram
 */
export function formatPostForTelegram(post: Post): {
  text: string
  photo?: string
  video?: string
  reply_markup?: InlineKeyboardMarkup
} {
  const result: any = {}

  // Convert HTML content to Telegram-compatible format
  const telegramText = convertHtmlToTelegramFormat(post.content)

  // If there's media, use it
  if (post.mediaUrl) {
    if (post.mediaType === 'PHOTO') {
      result.photo = post.mediaUrl
      result.text = telegramText // Will become caption
    } else if (post.mediaType === 'VIDEO') {
      result.video = post.mediaUrl
      result.text = telegramText // Will become caption
    } else {
      // If media type is unknown or DOCUMENT, just send text
      result.text = telegramText
    }
  } else {
    result.text = telegramText
  }

  // Add inline keyboard if buttons exist
  if (post.buttons && Array.isArray(post.buttons) && post.buttons.length > 0) {
    const inlineKeyboard: InlineKeyboardButton[][] = post.buttons.map(row =>
      row.map(btn => ({
        text: btn.text,
        url: btn.url,
        callback_data: btn.callbackData,
      }))
    )

    result.reply_markup = {
      inline_keyboard: inlineKeyboard,
    }
  }

  return result
}
