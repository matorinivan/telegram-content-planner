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
  const response = await fetch(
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
 * Format a Post object for sending to Telegram
 */
export function formatPostForTelegram(post: Post): {
  text: string
  photo?: string
  video?: string
  reply_markup?: InlineKeyboardMarkup
} {
  const result: any = {}

  // If there's media, use it
  if (post.mediaUrl) {
    if (post.mediaType === 'PHOTO') {
      result.photo = post.mediaUrl
      result.text = post.content // Will become caption
    } else if (post.mediaType === 'VIDEO') {
      result.video = post.mediaUrl
      result.text = post.content // Will become caption
    } else {
      // If media type is unknown or DOCUMENT, just send text
      result.text = post.content
    }
  } else {
    result.text = post.content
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
