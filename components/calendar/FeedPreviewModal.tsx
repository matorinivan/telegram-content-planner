'use client'

import { Post, InlineButton } from '@/types'
import { TelegramPreview } from '@/components/editor/TelegramPreview'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface FeedPreviewModalProps {
  isOpen: boolean
  onClose: () => void
  posts: Post[]
  channelName?: string
  channelUsername?: string
}

const X = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 6L6 18M6 6l12 12"/>
  </svg>
)

export function FeedPreviewModal({
  isOpen,
  onClose,
  posts,
  channelName = 'Мой канал',
  channelUsername = '@my_channel',
}: FeedPreviewModalProps) {
  if (!isOpen) return null

  // Фильтруем будущие посты и сортируем
  const futurePosts = posts
    .filter(post => post.scheduledAt && post.scheduledAt >= new Date())
    .sort((a, b) => {
      if (!a.scheduledAt || !b.scheduledAt) return 0
      return a.scheduledAt.getTime() - b.scheduledAt.getTime()
    })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px] animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[4px]"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-[700px] h-[85vh] bg-white rounded-[18px] shadow-[0_4px_20px_rgba(0,0,0,0.15)] overflow-hidden border border-[#E5E5EA]">
        {/* Header */}
        <div className="flex items-center justify-between px-[24px] py-[16px] border-b border-[#E5E5EA] bg-[#FAFAFA]">
          <div>
            <h2 className="text-[18px] font-semibold text-[#000000]">
              Предпросмотр ленты
            </h2>
            <p className="text-[13px] text-[#8E8E93] mt-[2px]">
              {futurePosts.length} запланированных постов
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-[8px] hover:bg-[#E5E5EA] rounded-full transition-colors"
          >
            <X className="w-[20px] h-[20px] text-[#8E8E93]" />
          </button>
        </div>

        {/* Feed Content */}
        <div className="p-[24px] overflow-y-auto h-[calc(85vh-80px)] bg-[#FAFAFA]">
          <div className="max-w-[500px] mx-auto space-y-[24px]">
            {futurePosts.length === 0 ? (
              <div className="text-center py-[64px] text-[#8E8E93]">
                <p className="text-[15px]">Нет запланированных постов</p>
              </div>
            ) : (
              futurePosts.map(post => (
                <div key={post.id}>
                  {/* Date Separator - Telegram style */}
                  <div className="text-center mb-[12px]">
                    <span className="inline-block px-[12px] py-[6px] bg-white rounded-[12px] text-[13px] text-[#8E8E93] shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
                      {format(post.scheduledAt!, 'd MMMM, HH:mm', { locale: ru })}
                    </span>
                  </div>

                  {/* Post Preview */}
                  <TelegramPreview
                    content={post.content}
                    mediaUrl={post.mediaUrl}
                    buttons={post.buttons as InlineButton[][] | null}
                    channelName={channelName}
                    channelUsername={channelUsername}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
