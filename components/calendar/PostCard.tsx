'use client'

import { Post } from '@/types'
import { cn } from '@/lib/utils'
import { CheckCircle, Calendar, FileText } from '@/components/icons'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface PostCardProps {
  post: Post
  compact?: boolean
  onClick?: (post: Post) => void
}

// Telegram-style status configuration
const statusConfig = {
  DRAFT: {
    color: 'bg-[#FAFAFA] text-[#8E8E93] border-[#E5E5EA]',
    dotColor: 'bg-[#8E8E93]',
    icon: FileText,
    label: 'Черновик',
  },
  SCHEDULED: {
    color: 'bg-[#F0F8FF] text-[#0088CC] border-[#0088CC]/20',
    dotColor: 'bg-[#0088CC]',
    icon: Calendar,
    label: 'Запланирован',
  },
  PUBLISHED: {
    color: 'bg-[#E8F5E9] text-[#1A9D59] border-[#1A9D59]/20',
    dotColor: 'bg-[#1A9D59]',
    icon: CheckCircle,
    label: 'Опубликован',
  },
  FAILED: {
    color: 'bg-[#FFEBEE] text-[#EF5350] border-[#EF5350]/20',
    dotColor: 'bg-[#EF5350]',
    icon: FileText,
    label: 'Ошибка',
  },
}

// Парсинг HTML для отображения форматирования
function parseHtmlToJsx(html: string): React.ReactNode {
  if (!html) return null

  const parser = new DOMParser()
  const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html')
  const container = doc.body.firstChild as HTMLElement

  function processNode(node: ChildNode, key: number): React.ReactNode {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as HTMLElement
      const children: React.ReactNode[] = []

      element.childNodes.forEach((child, index) => {
        const processed = processNode(child, index)
        if (processed) children.push(processed)
      })

      const childContent = children.length > 0 ? children : null

      switch (element.tagName.toLowerCase()) {
        case 'strong':
        case 'b':
          return <strong key={key} className="font-semibold">{childContent}</strong>
        case 'em':
        case 'i':
          return <em key={key} className="italic">{childContent}</em>
        case 'u':
          return <u key={key} className="underline">{childContent}</u>
        case 's':
          return <s key={key} className="line-through">{childContent}</s>
        case 'code':
          return <code key={key} className="px-1 py-0.5 bg-[#EFEFF4] rounded text-[12px] font-mono">{childContent}</code>
        default:
          return <span key={key}>{childContent}</span>
      }
    }

    return null
  }

  const elements: React.ReactNode[] = []
  if (container) {
    container.childNodes.forEach((child, index) => {
      const processed = processNode(child, index)
      if (processed) elements.push(processed)
    })
  }

  return elements.length > 0 ? elements : html
}

export function PostCard({ post, compact = false, onClick }: PostCardProps) {
  const config = statusConfig[post.status]
  const Icon = config.icon
  const hasMedia = !!post.mediaUrl

  // Больше не нужна - используем line-clamp в CSS

  const handleClick = () => {
    onClick?.(post)
  }

  // Compact view - Telegram style
  if (compact) {
    return (
      <div
        onClick={handleClick}
        className="bg-white border border-[#E5E5EA] rounded-[10px] p-[10px] hover:shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 cursor-pointer active:scale-[0.98]"
      >
        {/* Media thumbnail if exists */}
        {hasMedia && (
          <div className="mb-[8px] rounded-[6px] overflow-hidden">
            <img
              src={post.mediaUrl!}
              alt="Post media"
              className="w-full h-[80px] object-cover"
            />
          </div>
        )}

        <div className="flex items-start gap-[8px]">
          {/* Status dot - Telegram style */}
          <div className={cn('flex-shrink-0 mt-[4px] w-[8px] h-[8px] rounded-full', config.dotColor)} />

          <div className="flex-1 min-w-0">
            <div className="text-[13px] text-[#000000] line-clamp-2 leading-[18px]">
              {parseHtmlToJsx(post.content)}
            </div>
            {post.scheduledAt && (
              <p className="text-[11px] text-[#8E8E93] mt-[4px] leading-[14px]">
                {format(post.scheduledAt, 'HH:mm', { locale: ru })}
              </p>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Full view - Telegram message style
  return (
    <div
      onClick={handleClick}
      className="bg-white border border-[#E5E5EA] rounded-[12px] p-[16px] hover:shadow-[0_2px_12px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer active:scale-[0.98]"
    >
      {/* Header - Telegram style */}
      <div className="flex items-start justify-between gap-[8px] mb-[12px]">
        <div className={cn('flex items-center gap-[6px] px-[10px] py-[6px] rounded-[8px] border', config.color)}>
          <Icon className="w-[14px] h-[14px]" />
          <span className="text-[13px] font-medium leading-[16px]">{config.label}</span>
        </div>
        {post.scheduledAt && (
          <span className="text-[13px] text-[#8E8E93] leading-[16px]">
            {format(post.scheduledAt, 'HH:mm', { locale: ru })}
          </span>
        )}
      </div>

      {/* Media Preview - Telegram style */}
      {hasMedia && (
        <div className="mb-[12px] rounded-[10px] overflow-hidden">
          <img
            src={post.mediaUrl!}
            alt="Post media"
            className="w-full h-[160px] object-cover"
          />
        </div>
      )}

      {/* Content - Telegram style with formatting */}
      <div className="text-[15px] text-[#000000] line-clamp-3 leading-[21px] mb-[8px]">
        {parseHtmlToJsx(post.content)}
      </div>

      {/* Inline buttons - Telegram style */}
      {post.buttons && post.buttons.length > 0 && (
        <div className="flex flex-wrap gap-[4px] mt-[12px]">
          {post.buttons.flat().map((button, idx) => (
            <span
              key={idx}
              className="text-[13px] px-[12px] py-[6px] rounded-[8px] bg-white border border-[#0088CC]/20 text-[#0088CC] leading-[16px]"
            >
              {button.text}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
