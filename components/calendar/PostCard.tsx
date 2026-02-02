'use client'

import { Post } from '@/types'
import { cn } from '@/lib/utils'
import { CheckCircle, Calendar, FileText } from '@/components/icons'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface PostCardProps {
  post: Post
  compact?: boolean
}

const statusConfig = {
  DRAFT: {
    color: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
    icon: FileText,
    label: 'Черновик',
  },
  SCHEDULED: {
    color: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    icon: Calendar,
    label: 'Запланирован',
  },
  PUBLISHED: {
    color: 'bg-green-500/10 text-green-600 border-green-500/20',
    icon: CheckCircle,
    label: 'Опубликован',
  },
  FAILED: {
    color: 'bg-red-500/10 text-red-600 border-red-500/20',
    icon: FileText,
    label: 'Ошибка',
  },
}

export function PostCard({ post, compact = false }: PostCardProps) {
  const config = statusConfig[post.status]
  const Icon = config.icon
  const hasMedia = !!post.mediaUrl

  const truncateText = (text: string, length: number) => {
    if (text.length <= length) return text
    return text.substring(0, length) + '...'
  }

  if (compact) {
    return (
      <div
        className={cn(
          'p-3 rounded-lg border cursor-pointer hover:shadow-md transition-all group',
          config.color
        )}
      >
        <div className="flex items-start gap-2">
          <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium line-clamp-2">
              {truncateText(post.content, 60)}
            </p>
            {post.scheduledAt && (
              <p className="text-xs opacity-70 mt-1">
                {format(post.scheduledAt, 'HH:mm', { locale: ru })}
              </p>
            )}
          </div>
          {hasMedia && (
            <div className="w-2 h-2 rounded-full bg-current flex-shrink-0 mt-1" />
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'p-4 rounded-lg border cursor-pointer hover:shadow-lg transition-all group',
        config.color
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4" />
          <span className="text-xs font-medium">{config.label}</span>
        </div>
        {post.scheduledAt && (
          <span className="text-xs opacity-70">
            {format(post.scheduledAt, 'HH:mm', { locale: ru })}
          </span>
        )}
      </div>

      {hasMedia && (
        <div className="mb-3 rounded-md overflow-hidden">
          <img
            src={post.mediaUrl!}
            alt="Post media"
            className="w-full h-32 object-cover group-hover:scale-105 transition-transform"
          />
        </div>
      )}

      <p className="text-sm line-clamp-3 mb-2">
        {post.content}
      </p>

      {post.buttons && post.buttons.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {post.buttons.map((button, idx) => (
            <span
              key={idx}
              className="text-xs px-2 py-1 rounded bg-current/10 opacity-70"
            >
              {button.text}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
