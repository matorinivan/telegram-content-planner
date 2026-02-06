'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { formatDistanceToNow } from 'date-fns'
import { ru } from 'date-fns/locale'

interface Trend {
  id: string
  title: string
  description: string | null
  url: string | null
  imageUrl: string | null
  summary: string | null
  score: number
  category: string | null
  publishedAt: string | null
  fetchedAt: string
  isUsed: boolean
  source: {
    id: string
    name: string
    type: string
  }
}

interface TrendCardProps {
  trend: Trend
  onSummarize: () => void
  onCreatePost: () => void
}

export function TrendCard({ trend, onSummarize, onCreatePost }: TrendCardProps) {
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  const handleSummarize = async () => {
    setIsSummarizing(true)
    try {
      await onSummarize()
    } finally {
      setIsSummarizing(false)
    }
  }

  const timeAgo = trend.publishedAt
    ? formatDistanceToNow(new Date(trend.publishedAt), {
        addSuffix: true,
        locale: ru,
      })
    : formatDistanceToNow(new Date(trend.fetchedAt), {
        addSuffix: true,
        locale: ru,
      })

  // Extract domain from URL
  const domain = trend.url
    ? new URL(trend.url).hostname.replace('www.', '')
    : null

  // Extract channel name for Telegram URLs (t.me/channel/123)
  const telegramChannel = trend.url && domain === 't.me'
    ? (() => {
        const match = trend.url.match(/t\.me\/([^\/]+)/)
        return match ? `@${match[1]}` : null
      })()
    : null

  return (
    <div
      className={`bg-white border rounded-2xl overflow-hidden transition-all ${
        trend.isUsed
          ? 'border-[#E5E5EA] opacity-60'
          : 'border-[#E5E5EA] hover:border-[#0088CC]/30 hover:shadow-md'
      }`}
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-4">
          {/* Image */}
          {trend.imageUrl && (
            <div className="flex-shrink-0">
              <img
                src={trend.imageUrl}
                alt=""
                className="w-24 h-24 object-cover rounded-xl"
                onError={(e) => {
                  ;(e.target as HTMLImageElement).style.display = 'none'
                }}
              />
            </div>
          )}

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Meta */}
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              {/* Show Telegram channel name for Telegram posts */}
              {telegramChannel ? (
                <span className="text-[13px] text-[#0088CC] font-medium">
                  {telegramChannel}
                </span>
              ) : (
                <>
                  <span className="text-[13px] text-[#8E8E93]">
                    {trend.source.name}
                  </span>
                  {domain && (
                    <>
                      <span className="text-[#E5E5EA]">•</span>
                      <span className="text-[13px] text-[#8E8E93]">{domain}</span>
                    </>
                  )}
                </>
              )}
              <span className="text-[#E5E5EA]">•</span>
              <span className="text-[13px] text-[#8E8E93]">{timeAgo}</span>
              {trend.category && (
                <>
                  <span className="text-[#E5E5EA]">•</span>
                  <span className="px-2 py-0.5 bg-[#F0F8FF] text-[#0088CC] text-[12px] rounded-full">
                    {trend.category}
                  </span>
                </>
              )}
              {trend.isUsed && (
                <span className="px-2 py-0.5 bg-[#E8F5E9] text-[#2E7D32] text-[12px] rounded-full">
                  Использован
                </span>
              )}
            </div>

            {/* Title */}
            <h3 className="text-[16px] font-medium text-[#000000] mb-2 line-clamp-2">
              {trend.title}
            </h3>

            {/* Description or Summary */}
            {trend.summary ? (
              <div className="mb-3">
                <p className="text-[14px] text-[#333333] bg-[#F8F9FA] p-3 rounded-xl border-l-3 border-[#0088CC]">
                  {trend.summary}
                </p>
              </div>
            ) : trend.description ? (
              <p
                className={`text-[14px] text-[#666666] mb-3 ${
                  isExpanded ? '' : 'line-clamp-2'
                }`}
              >
                {trend.description}
              </p>
            ) : null}

            {/* Expand button for long descriptions */}
            {!trend.summary &&
              trend.description &&
              trend.description.length > 200 && (
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="text-[13px] text-[#0088CC] hover:underline mb-3"
                >
                  {isExpanded ? 'Свернуть' : 'Показать полностью'}
                </button>
              )}
          </div>

          {/* Score badge */}
          {trend.score > 0 && (
            <div className="flex-shrink-0">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-[14px] font-medium ${
                  trend.score >= 20
                    ? 'bg-[#E8F5E9] text-[#2E7D32]'
                    : trend.score >= 10
                    ? 'bg-[#FFF3E0] text-[#E65100]'
                    : 'bg-[#F5F5F5] text-[#757575]'
                }`}
              >
                {trend.score}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[#F0F0F0]">
          <Button
            size="sm"
            onClick={onCreatePost}
            disabled={trend.isUsed}
          >
            <svg
              className="w-4 h-4 mr-1.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Создать пост
          </Button>

          {!trend.summary && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleSummarize}
              isLoading={isSummarizing}
            >
              <svg
                className="w-4 h-4 mr-1.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
              AI саммари
            </Button>
          )}

          {trend.url && (
            <a
              href={trend.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto"
            >
              <Button size="sm" variant="ghost">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </Button>
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
