// User types
export interface User {
  id: string
  telegramId: bigint
  username: string | null
  firstName: string
  lastName: string | null
  photoUrl: string | null
  createdAt: Date
  updatedAt: Date
}

// Channel types
export interface Channel {
  id: string
  telegramId: bigint
  username: string
  title: string
  photoUrl: string | null
  userId: string
  createdAt: Date
  updatedAt: Date
}

// Post types
export type PostStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED'
export type MediaType = 'PHOTO' | 'VIDEO' | 'DOCUMENT'

export interface InlineButton {
  text: string
  url?: string
  callbackData?: string
}

export interface Post {
  id: string
  content: string
  mediaUrl: string | null
  mediaType: MediaType | null
  buttons: InlineButton[][] | null
  scheduledAt: Date | null
  publishedAt: Date | null
  status: PostStatus
  telegramMsgId: bigint | null
  channelId: string
  channel?: Channel
  userId: string
  user?: User
  analytics?: PostAnalytics
  createdAt: Date
  updatedAt: Date
}

// Analytics types
export interface PostAnalytics {
  id: string
  views: number
  forwards: number
  reactions: Record<string, number> | null
  postId: string | null
  channelId: string
  date: Date
  createdAt: Date
}

export interface ChannelStats {
  totalPosts: number
  totalViews: number
  totalForwards: number
  avgViews: number
  topReactions: { emoji: string; count: number }[]
}

// RSS/Trends types
export interface RssSource {
  id: string
  url: string
  title: string
  category: string | null
  userId: string
  lastFetched: Date | null
  createdAt: Date
}

export interface TrendItem {
  id: string
  title: string
  description: string
  url: string
  source: string
  publishedAt: Date
  category: string | null
}

// Calendar types
export type CalendarView = 'day' | 'week' | 'month'

export interface CalendarDay {
  date: Date
  posts: Post[]
  isToday: boolean
  isCurrentMonth: boolean
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

// Telegram Auth types
export interface TelegramAuthData {
  id: number
  first_name: string
  last_name?: string
  username?: string
  photo_url?: string
  auth_date: number
  hash: string
}

// Template types
export type TemplateType = 'IMAGE_TEMPLATE' | 'LOGO' | 'BRAND_STYLE'

export interface Template {
  id: string
  userId: string
  name: string
  description: string | null
  type: TemplateType
  imageUrl: string | null
  prompt: string | null
  style: string | null
  logoUrl: string | null
  position: string | null
  createdAt: Date
  updatedAt: Date
}
