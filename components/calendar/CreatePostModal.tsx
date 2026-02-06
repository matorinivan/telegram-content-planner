'use client'

import { useState, useEffect } from 'react'
import { Button, Input } from '@/components/ui'
import { Post, InlineButton } from '@/types'
import { format } from 'date-fns'
import { WysiwygEditor } from '@/components/editor/WysiwygEditor'
import { TelegramPreview } from '@/components/editor/TelegramPreview'

interface CreatePostModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (post: Partial<Post>) => void
  initialDate?: Date
  editPost?: Post | null
}

const X = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 6L6 18M6 6l12 12"/>
  </svg>
)

// Telegram caption limit for posts with media
const TELEGRAM_CAPTION_LIMIT = 1024  // Лимит для постов с медиа (фото/видео)
const TELEGRAM_MESSAGE_LIMIT = 4096  // Лимит для обычных текстовых постов

// Function to get plain text length (without HTML tags)
function getPlainTextLength(html: string): number {
  if (!html) return 0
  // Remove HTML tags to count real text length
  const text = html
    .replace(/<[^>]*>/g, '') // Remove all tags
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .trim()
  return text.length
}

export function CreatePostModal({
  isOpen,
  onClose,
  onSave,
  initialDate,
  editPost,
}: CreatePostModalProps) {
  const [content, setContent] = useState('')
  const [mediaUrl, setMediaUrl] = useState('')
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [buttons, setButtons] = useState<InlineButton[][]>([])
  const [showPreview, setShowPreview] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  useEffect(() => {
    if (editPost) {
      setContent(editPost.content)
      setMediaUrl(editPost.mediaUrl || '')
      setButtons((editPost.buttons as InlineButton[][]) || [])
      if (editPost.scheduledAt) {
        setScheduledDate(format(editPost.scheduledAt, 'yyyy-MM-dd'))
        setScheduledTime(format(editPost.scheduledAt, 'HH:mm'))
      }
    } else {
      // Всегда устанавливаем дефолтные дату/время при создании нового поста
      const now = new Date() // Текущее время в локальном часовом поясе

      // Для даты используем initialDate (день, на который кликнули) или сегодня
      const dateToUse = initialDate || now

      // Для времени - следующий час от ТЕКУЩЕГО времени (в локальном часовом поясе)
      const nextHour = new Date()
      nextHour.setHours(nextHour.getHours() + 1)
      nextHour.setMinutes(0)
      nextHour.setSeconds(0)

      setScheduledDate(format(dateToUse, 'yyyy-MM-dd'))
      setScheduledTime(format(nextHour, 'HH:mm'))
    }
  }, [editPost, initialDate, isOpen])

  // Validate text length based on message type (with/without media)
  useEffect(() => {
    const textLength = getPlainTextLength(content)

    if (mediaUrl) {
      // Post with media - caption limit 1024 characters
      if (textLength > TELEGRAM_CAPTION_LIMIT) {
        setValidationError(
          `Текст слишком длинный для поста с изображением (${textLength}/${TELEGRAM_CAPTION_LIMIT} символов). Уберите изображение или сократите текст.`
        )
      } else {
        setValidationError(null)
      }
    } else {
      // Post without media - message limit 4096 characters
      if (textLength > TELEGRAM_MESSAGE_LIMIT) {
        setValidationError(
          `Текст слишком длинный (${textLength}/${TELEGRAM_MESSAGE_LIMIT} символов). Сократите текст или разделите на несколько постов.`
        )
      } else {
        setValidationError(null)
      }
    }
  }, [content, mediaUrl])

  const handleSave = () => {
    // Всегда устанавливаем scheduledAt (используем текущие значения или дефолт)
    let scheduledAt: Date

    if (scheduledDate && scheduledTime) {
      scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`)
    } else {
      // Если по какой-то причине дата/время пустые, используем "через час"
      const now = new Date()
      now.setHours(now.getHours() + 1)
      now.setMinutes(0)
      now.setSeconds(0)
      scheduledAt = now
    }

    const post: Partial<Post> = {
      content,
      mediaUrl: mediaUrl || null,
      buttons: buttons.length > 0 ? buttons : null,
      scheduledAt, // Всегда Date, никогда не null
      status: 'SCHEDULED', // Автоматически в очередь на публикацию
      ...(editPost ? { id: editPost.id } : {}),
    }

    onSave(post)
    handleClose()
  }

  const handleClose = () => {
    setContent('')
    setMediaUrl('')
    setButtons([])
    setScheduledDate('')
    setScheduledTime('')
    setShowPreview(false)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px] animate-in fade-in duration-200">
      {/* Backdrop - Telegram Style */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[4px]"
        onClick={handleClose}
      />

      {/* Preview Modal - слева от основного (Telegram style) */}
      {showPreview && (
        <div className="relative mr-4 bg-white rounded-[18px] shadow-[0_2px_12px_rgba(0,0,0,0.12)] p-[20px] border border-[#E5E5EA] max-h-[80vh] overflow-y-auto animate-slide-in">
          <div className="flex items-center justify-between mb-[16px]">
            <h3 className="text-[14px] font-medium text-[#8E8E93] uppercase tracking-wide">Предпросмотр</h3>
            <button
              onClick={() => setShowPreview(false)}
              className="p-[6px] hover:bg-[#F0F0F0] rounded-full transition-colors"
            >
              <X className="w-[18px] h-[18px] text-[#8E8E93]" />
            </button>
          </div>
          <TelegramPreview
            content={content}
            mediaUrl={mediaUrl}
            buttons={buttons}
            channelName="Мой канал"
            channelUsername="@my_channel"
          />
        </div>
      )}

      {/* Modal - Telegram Style */}
      <div className="relative w-full max-w-2xl bg-white rounded-[18px] shadow-[0_4px_20px_rgba(0,0,0,0.15)] overflow-hidden border border-[#E5E5EA]">
        {/* Header - Telegram Style */}
        <div className="flex items-center justify-between px-[20px] py-[16px] border-b border-[#E5E5EA] bg-[#FAFAFA]">
          <h2 className="text-[18px] font-semibold text-[#000000]">
            {editPost ? 'Редактировать пост' : 'Новый пост'}
          </h2>
          <button
            onClick={handleClose}
            className="p-[8px] hover:bg-[#E5E5EA] rounded-full transition-colors"
          >
            <X className="w-[20px] h-[20px] text-[#8E8E93]" />
          </button>
        </div>

        {/* Body - Telegram Style */}
        <div className="p-[20px] space-y-[16px] max-h-[70vh] overflow-y-auto">
          {/* WYSIWYG Editor */}
          <WysiwygEditor
            content={content}
            onContentChange={setContent}
            mediaUrl={mediaUrl}
            onMediaUrlChange={(url) => setMediaUrl(url || '')}
            buttons={buttons}
            onButtonsChange={setButtons}
            onPreviewClick={() => setShowPreview(true)}
          />

          {/* Schedule - Telegram Style */}
          <div className="grid grid-cols-2 gap-[12px]">
            <div>
              <label className="block text-[15px] font-medium mb-[8px] text-[#000000]">
                Дата публикации
              </label>
              <Input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[15px] font-medium mb-[8px] text-[#000000]">
                Время
              </label>
              <Input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Footer - Telegram Style */}
        <div className="flex flex-col gap-[12px] px-[20px] py-[16px] border-t border-[#E5E5EA] bg-[#FAFAFA]">
          {/* Show validation error */}
          {validationError && (
            <div className="flex items-start gap-[8px] p-[12px] bg-[#FEE2E2] border border-[#EF4444] rounded-[10px]">
              <span className="text-[14px] text-[#DC2626]">⚠️ {validationError}</span>
            </div>
          )}

          {/* Show character counter always with dynamic limit */}
          {(() => {
            const textLength = getPlainTextLength(content)
            const limit = mediaUrl ? TELEGRAM_CAPTION_LIMIT : TELEGRAM_MESSAGE_LIMIT
            const isOverLimit = textLength > limit

            return (
              <div className="flex items-center justify-between text-[13px] text-[#8E8E93]">
                <span>Символов в тексте:</span>
                <span className={isOverLimit ? 'text-[#DC2626] font-semibold' : ''}>
                  {textLength} / {limit}
                </span>
              </div>
            )
          })()}

          {/* Buttons */}
          <div className="flex items-center justify-end gap-[12px]">
            <Button variant="ghost" onClick={handleClose} size="lg">
              Отмена
            </Button>
            <Button
              onClick={handleSave}
              disabled={!content.trim() || !!validationError}
              size="lg"
            >
              {editPost ? 'Сохранить' : 'Создать'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
