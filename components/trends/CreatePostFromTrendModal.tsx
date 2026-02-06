'use client'

import { useState, useEffect } from 'react'
import { Button, Input } from '@/components/ui'
import { WysiwygEditor } from '@/components/editor/WysiwygEditor'
import { TelegramPreview } from '@/components/editor/TelegramPreview'
import { InlineButton } from '@/types'
import { format } from 'date-fns'

interface Trend {
  id: string
  title: string
  description: string | null
  url: string | null
  imageUrl: string | null
  summary: string | null
}

interface Channel {
  id: string
  title: string
  username: string
}

interface CreatePostFromTrendModalProps {
  trend: Trend
  onClose: () => void
  onSuccess: () => void
}

const STYLES = [
  { value: 'informative', label: 'Информативный', description: 'Факты и цифры' },
  { value: 'casual', label: 'Разговорный', description: 'Легко и с юмором' },
  { value: 'professional', label: 'Профессиональный', description: 'Деловой тон' },
  { value: 'engaging', label: 'Вовлекающий', description: 'Вопросы и интрига' },
  { value: 'news', label: 'Новостной', description: 'Кратко и по существу' },
  { value: 'opinion', label: 'Авторский', description: 'С личным мнением' },
]

// Telegram limits
const TELEGRAM_CAPTION_LIMIT = 1024
const TELEGRAM_MESSAGE_LIMIT = 4096

function getPlainTextLength(html: string): number {
  if (!html) return 0
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim().length
}

export function CreatePostFromTrendModal({
  trend,
  onClose,
  onSuccess,
}: CreatePostFromTrendModalProps) {
  const [channels, setChannels] = useState<Channel[]>([])
  const [selectedChannel, setSelectedChannel] = useState<string>('')
  const [style, setStyle] = useState('informative')
  const [includeLink, setIncludeLink] = useState(true)

  // Editor state (same as calendar)
  const [content, setContent] = useState('')
  const [mediaUrl, setMediaUrl] = useState<string | null>(trend.imageUrl)
  const [buttons, setButtons] = useState<InlineButton[][]>([])

  // UI state
  const [step, setStep] = useState<'style' | 'edit'>('style')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  // Scheduling
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [publishType, setPublishType] = useState<'draft' | 'schedule' | 'now'>('schedule')

  // Fetch channels
  useEffect(() => {
    const fetchChannels = async () => {
      try {
        const res = await fetch('/api/channels')
        const data = await res.json()
        if (data.success && data.data.length > 0) {
          setChannels(data.data)
          setSelectedChannel(data.data[0].id)
        }
      } catch (err) {
        console.error('Error fetching channels:', err)
      }
    }
    fetchChannels()

    // Set default date/time
    const now = new Date()
    now.setHours(now.getHours() + 1)
    now.setMinutes(0)
    setScheduledDate(format(now, 'yyyy-MM-dd'))
    setScheduledTime(format(now, 'HH:mm'))
  }, [])

  // Validate text length
  useEffect(() => {
    const textLength = getPlainTextLength(content)
    const limit = mediaUrl ? TELEGRAM_CAPTION_LIMIT : TELEGRAM_MESSAGE_LIMIT

    if (textLength > limit) {
      setValidationError(
        `Текст слишком длинный (${textLength}/${limit} символов). ${
          mediaUrl ? 'Уберите изображение или сократите текст.' : 'Сократите текст.'
        }`
      )
    } else {
      setValidationError(null)
    }
  }, [content, mediaUrl])

  // Generate content from trend
  const handleGenerate = async () => {
    setIsGenerating(true)
    setError(null)

    try {
      const res = await fetch(`/api/trends/${trend.id}/to-post`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          style,
          includeLink,
          saveAsPost: false,
        }),
      })

      const data = await res.json()

      if (data.success) {
        setContent(data.data.content)
        if (data.data.imageUrl) {
          setMediaUrl(data.data.imageUrl)
        }
        setStep('edit')
      } else {
        setError(data.error || 'Ошибка генерации')
      }
    } catch (err) {
      setError('Ошибка сети')
    } finally {
      setIsGenerating(false)
    }
  }

  // Save post
  const handleSave = async () => {
    if (!selectedChannel) {
      setError('Выберите канал')
      return
    }

    if (validationError) {
      setError(validationError)
      return
    }

    if (publishType === 'schedule' && (!scheduledDate || !scheduledTime)) {
      setError('Выберите дату и время публикации')
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      let status = 'DRAFT'
      let scheduledAt = null

      if (publishType === 'schedule') {
        status = 'SCHEDULED'
        scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString()
      } else if (publishType === 'now') {
        status = 'SCHEDULED'
        scheduledAt = new Date().toISOString()
      }

      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          mediaUrl,
          mediaType: mediaUrl ? 'PHOTO' : null,
          buttons: buttons.length > 0 ? buttons : null,
          channelId: selectedChannel,
          status,
          scheduledAt,
        }),
      })

      const data = await res.json()

      if (data.success) {
        // Mark trend as used
        await fetch(`/api/trends/${trend.id}/to-post`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ saveAsPost: false }),
        })

        onSuccess()
      } else {
        setError(data.error || 'Ошибка сохранения')
      }
    } catch (err) {
      setError('Ошибка сети')
    } finally {
      setIsSaving(false)
    }
  }

  const selectedChannelData = channels.find(c => c.id === selectedChannel)
  const textLength = getPlainTextLength(content)
  const limit = mediaUrl ? TELEGRAM_CAPTION_LIMIT : TELEGRAM_MESSAGE_LIMIT

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px] animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[4px]"
        onClick={onClose}
      />

      {/* Preview Modal */}
      {showPreview && (
        <div className="relative mr-4 bg-white rounded-[18px] shadow-[0_2px_12px_rgba(0,0,0,0.12)] p-[20px] border border-[#E5E5EA] max-h-[80vh] overflow-y-auto animate-slide-in">
          <div className="flex items-center justify-between mb-[16px]">
            <h3 className="text-[14px] font-medium text-[#8E8E93] uppercase tracking-wide">
              Предпросмотр
            </h3>
            <button
              onClick={() => setShowPreview(false)}
              className="p-[6px] hover:bg-[#F0F0F0] rounded-full transition-colors"
            >
              <svg className="w-[18px] h-[18px] text-[#8E8E93]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <TelegramPreview
            content={content}
            mediaUrl={mediaUrl || ''}
            buttons={buttons}
            channelName={selectedChannelData?.title || 'Канал'}
            channelUsername={selectedChannelData?.username ? `@${selectedChannelData.username}` : '@channel'}
          />
        </div>
      )}

      {/* Modal */}
      <div className="relative w-full max-w-3xl bg-white rounded-[18px] shadow-[0_4px_20px_rgba(0,0,0,0.15)] overflow-hidden border border-[#E5E5EA]">
        {/* Header */}
        <div className="flex items-center justify-between px-[20px] py-[16px] border-b border-[#E5E5EA] bg-[#FAFAFA]">
          <h2 className="text-[18px] font-semibold text-[#000000]">
            Создать пост из тренда
          </h2>
          <button
            onClick={onClose}
            className="p-[8px] hover:bg-[#E5E5EA] rounded-full transition-colors"
          >
            <svg className="w-[20px] h-[20px] text-[#8E8E93]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-[20px] space-y-[16px] max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="p-4 bg-[#EF5350]/10 border border-[#EF5350]/20 rounded-xl text-[#EF5350] text-sm">
              {error}
            </div>
          )}

          {/* Trend preview */}
          <div className="bg-[#F8F9FA] rounded-xl p-4">
            <h3 className="font-medium text-[#000000] mb-2">{trend.title}</h3>
            {trend.summary && (
              <p className="text-[14px] text-[#666666]">{trend.summary}</p>
            )}
          </div>

          {/* Step 1: Style selection */}
          {step === 'style' && (
            <>
              <div>
                <label className="block text-[15px] font-medium mb-3 text-[#000000]">
                  Стиль поста
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {STYLES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setStyle(s.value)}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        style === s.value
                          ? 'border-[#0088CC] bg-[#F0F8FF]'
                          : 'border-[#E5E5EA] hover:border-[#CCCCCC]'
                      }`}
                    >
                      <div className="font-medium text-[14px] text-[#000000]">{s.label}</div>
                      <div className="text-[12px] text-[#8E8E93]">{s.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeLink}
                  onChange={(e) => setIncludeLink(e.target.checked)}
                  className="w-4 h-4 rounded border-[#E5E5EA] text-[#0088CC] focus:ring-[#0088CC]"
                />
                <span className="text-[15px] text-[#000000]">Добавить ссылку на источник</span>
              </label>

              <Button onClick={handleGenerate} isLoading={isGenerating} className="w-full">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                Сгенерировать текст
              </Button>
            </>
          )}

          {/* Step 2: Edit content using WysiwygEditor (same as calendar) */}
          {step === 'edit' && (
            <>
              {/* WysiwygEditor - same component as calendar */}
              <WysiwygEditor
                content={content}
                onContentChange={setContent}
                mediaUrl={mediaUrl}
                onMediaUrlChange={setMediaUrl}
                buttons={buttons}
                onButtonsChange={setButtons}
                onPreviewClick={() => setShowPreview(true)}
              />

              {/* Channel select */}
              <div>
                <label className="block text-[15px] font-medium mb-2 text-[#000000]">
                  Канал
                </label>
                {channels.length > 0 ? (
                  <select
                    value={selectedChannel}
                    onChange={(e) => setSelectedChannel(e.target.value)}
                    className="w-full h-[44px] px-4 rounded-[10px] border border-[#E5E5EA] bg-white text-[15px]"
                  >
                    {channels.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.title} (@{ch.username})
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-[14px] text-[#8E8E93]">
                    Нет доступных каналов.{' '}
                    <a href="/channels" className="text-[#0088CC] hover:underline">
                      Добавить канал
                    </a>
                  </p>
                )}
              </div>

              {/* Publish type */}
              <div>
                <label className="block text-[15px] font-medium mb-3 text-[#000000]">
                  Публикация
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setPublishType('draft')}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      publishType === 'draft'
                        ? 'border-[#0088CC] bg-[#F0F8FF]'
                        : 'border-[#E5E5EA] hover:border-[#CCCCCC]'
                    }`}
                  >
                    <svg className="w-6 h-6 mx-auto mb-2 text-[#666666]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div className="font-medium text-[14px]">Черновик</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPublishType('schedule')}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      publishType === 'schedule'
                        ? 'border-[#0088CC] bg-[#F0F8FF]'
                        : 'border-[#E5E5EA] hover:border-[#CCCCCC]'
                    }`}
                  >
                    <svg className="w-6 h-6 mx-auto mb-2 text-[#666666]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <div className="font-medium text-[14px]">Запланировать</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPublishType('now')}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      publishType === 'now'
                        ? 'border-[#0088CC] bg-[#F0F8FF]'
                        : 'border-[#E5E5EA] hover:border-[#CCCCCC]'
                    }`}
                  >
                    <svg className="w-6 h-6 mx-auto mb-2 text-[#666666]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <div className="font-medium text-[14px]">Сейчас</div>
                  </button>
                </div>
              </div>

              {/* Date/Time picker */}
              {publishType === 'schedule' && (
                <div className="grid grid-cols-2 gap-[12px]">
                  <div>
                    <label className="block text-[15px] font-medium mb-[8px] text-[#000000]">
                      Дата публикации
                    </label>
                    <Input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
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
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {step === 'edit' && (
          <div className="flex flex-col gap-[12px] px-[20px] py-[16px] border-t border-[#E5E5EA] bg-[#FAFAFA]">
            {/* Validation error */}
            {validationError && (
              <div className="flex items-start gap-[8px] p-[12px] bg-[#FEE2E2] border border-[#EF4444] rounded-[10px]">
                <span className="text-[14px] text-[#DC2626]">⚠️ {validationError}</span>
              </div>
            )}

            {/* Character counter */}
            <div className="flex items-center justify-between text-[13px] text-[#8E8E93]">
              <span>Символов в тексте:</span>
              <span className={textLength > limit ? 'text-[#DC2626] font-semibold' : ''}>
                {textLength} / {limit}
              </span>
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-between gap-[12px]">
              <Button
                variant="ghost"
                onClick={() => setStep('style')}
                size="lg"
              >
                ← Назад
              </Button>
              <div className="flex gap-[12px]">
                <Button variant="ghost" onClick={onClose} size="lg">
                  Отмена
                </Button>
                <Button
                  onClick={handleSave}
                  isLoading={isSaving}
                  disabled={!content.trim() || !selectedChannel || !!validationError}
                  size="lg"
                >
                  {publishType === 'draft' && 'Сохранить черновик'}
                  {publishType === 'schedule' && 'Запланировать'}
                  {publishType === 'now' && 'Опубликовать сейчас'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
