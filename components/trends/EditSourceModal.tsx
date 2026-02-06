'use client'

import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import {
  PRESET_RSS_SOURCES,
  TELEGRAM_CHANNEL_PRESETS,
  TELEGRAM_CATEGORIES,
} from '@/lib/trends'

interface TrendSource {
  id: string
  name: string
  type: string
  config: Record<string, any>
  isActive: boolean
}

interface EditSourceModalProps {
  source: TrendSource
  onClose: () => void
  onSuccess: () => void
}

const FRESHNESS_OPTIONS = [
  { value: 'pd', label: 'За день' },
  { value: 'pw', label: 'За неделю' },
  { value: 'pm', label: 'За месяц' },
  { value: 'py', label: 'За год' },
]

export function EditSourceModal({ source, onClose, onSuccess }: EditSourceModalProps) {
  // Common state
  const [name, setName] = useState(source.name)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // For telegram_query
  const [telegramChannels, setTelegramChannels] = useState<string[]>([])
  const [telegramKeywords, setTelegramKeywords] = useState('')
  const [telegramFreshness, setTelegramFreshness] = useState('pw')
  const [customTelegramChannel, setCustomTelegramChannel] = useState('')

  // For news_query
  const [newsKeywords, setNewsKeywords] = useState('')
  const [newsFreshness, setNewsFreshness] = useState('pw')
  const [newsRssUrls, setNewsRssUrls] = useState<string[]>([])
  const [customRssUrl, setCustomRssUrl] = useState('')

  // Initialize state from source config
  useEffect(() => {
    const config = source.config || {}

    if (source.type === 'telegram_query') {
      setTelegramChannels(config.channels || [])
      setTelegramKeywords((config.keywords || []).join(', '))
      setTelegramFreshness(config.freshness || 'pw')
    } else if (source.type === 'news_query') {
      setNewsKeywords((config.keywords || []).join(', '))
      setNewsFreshness(config.freshness || 'pw')
      setNewsRssUrls(config.rssUrls || [])
    }
  }, [source])

  // Toggle Telegram channel
  const toggleChannel = (username: string) => {
    setTelegramChannels(prev =>
      prev.includes(username)
        ? prev.filter(u => u !== username)
        : [...prev, username]
    )
  }

  // Add custom Telegram channel
  const addCustomChannel = () => {
    const clean = customTelegramChannel.replace('@', '').trim()
    if (clean && !telegramChannels.includes(clean)) {
      setTelegramChannels(prev => [...prev, clean])
      setCustomTelegramChannel('')
    }
  }

  // Toggle RSS source
  const toggleRss = (url: string) => {
    setNewsRssUrls(prev =>
      prev.includes(url)
        ? prev.filter(u => u !== url)
        : [...prev, url]
    )
  }

  // Add custom RSS
  const addCustomRss = () => {
    try {
      new URL(customRssUrl)
      if (!newsRssUrls.includes(customRssUrl)) {
        setNewsRssUrls(prev => [...prev, customRssUrl])
        setCustomRssUrl('')
      }
    } catch {
      setError('Некорректный URL')
    }
  }

  // Validation
  const canSubmit = useMemo(() => {
    if (!name.trim()) return false

    if (source.type === 'telegram_query') {
      return telegramChannels.length > 0
    } else if (source.type === 'news_query') {
      return newsKeywords.trim().length > 0 || newsRssUrls.length > 0
    }

    return true
  }, [name, source.type, telegramChannels, newsKeywords, newsRssUrls])

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return

    setIsSubmitting(true)
    setError(null)

    try {
      let config: Record<string, any> = {}

      if (source.type === 'telegram_query') {
        config = {
          channels: telegramChannels,
          keywords: telegramKeywords.split(',').map(k => k.trim()).filter(Boolean),
          freshness: telegramFreshness,
        }
        if (config.keywords.length === 0) delete config.keywords
      } else if (source.type === 'news_query') {
        const keywordsList = newsKeywords.split(',').map(k => k.trim()).filter(Boolean)
        config = {
          keywords: keywordsList.length > 0 ? keywordsList : undefined,
          freshness: newsFreshness,
          rssUrls: newsRssUrls.length > 0 ? newsRssUrls : undefined,
        }
      }

      const res = await fetch(`/api/trends/sources/${source.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          config,
        }),
      })

      const data = await res.json()

      if (data.success) {
        onSuccess()
      } else {
        const errorMsg = data.details
          ? `${data.error}: ${data.details}`
          : data.error || 'Ошибка обновления'
        setError(errorMsg)
      }
    } catch (err) {
      console.error('Update error:', err)
      setError('Ошибка сети')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Get all telegram categories with their channels
  const allTelegramChannels = useMemo(() => {
    const channels: Array<{ username: string; name: string; category: string }> = []
    for (const [category, list] of Object.entries(TELEGRAM_CHANNEL_PRESETS)) {
      for (const ch of list) {
        channels.push({
          username: ch.username,
          name: ch.name,
          category,
        })
      }
    }
    return channels
  }, [])

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-[#E5E5EA] flex-shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#000000]">
              Редактировать запрос
            </h2>
            <button
              onClick={onClose}
              className="text-[#8E8E93] hover:text-[#000000] transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="text-[13px] text-[#8E8E93] mt-1">
            Тип: {source.type === 'telegram_query' ? 'Telegram каналы' : 'Новости'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {error && (
              <div className="p-4 bg-[#EF5350]/10 border border-[#EF5350]/20 rounded-xl text-[#EF5350] text-sm">
                {error}
              </div>
            )}

            {/* Name */}
            <div className="space-y-2">
              <label className="block text-[13px] font-medium text-[#666666]">
                Название запроса <span className="text-[#EF5350]">*</span>
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Название..."
              />
            </div>

            {/* Telegram Query Editor */}
            {source.type === 'telegram_query' && (
              <>
                {/* Keywords */}
                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-[#666666]">
                    Ключевые слова
                  </label>
                  <Input
                    value={telegramKeywords}
                    onChange={(e) => setTelegramKeywords(e.target.value)}
                    placeholder="AI, нейросети, стартап..."
                  />
                  <p className="text-[12px] text-[#8E8E93]">
                    Через запятую. Если пусто — покажет все посты
                  </p>
                </div>

                {/* Freshness */}
                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-[#666666]">
                    Период
                  </label>
                  <select
                    value={telegramFreshness}
                    onChange={(e) => setTelegramFreshness(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-lg border border-[#E5E5EA] bg-white text-[14px]"
                  >
                    {FRESHNESS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                {/* Selected channels */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-[13px] font-medium text-[#666666]">
                      Выбранные каналы ({telegramChannels.length})
                    </label>
                  </div>

                  {telegramChannels.length > 0 && (
                    <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto p-2 bg-[#FAFAFA] rounded-xl">
                      {telegramChannels.map((username) => (
                        <span
                          key={username}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0088CC]/10 text-[#0088CC] rounded-full text-[13px]"
                        >
                          @{username}
                          <button
                            type="button"
                            onClick={() => toggleChannel(username)}
                            className="ml-1 hover:text-[#EF5350]"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Add custom channel */}
                  <div className="flex gap-2">
                    <Input
                      value={customTelegramChannel}
                      onChange={(e) => setCustomTelegramChannel(e.target.value)}
                      placeholder="@username"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addCustomChannel()
                        }
                      }}
                    />
                    <Button type="button" variant="outline" onClick={addCustomChannel}>
                      Добавить
                    </Button>
                  </div>

                  {/* Quick add from presets */}
                  <details className="group">
                    <summary className="text-[13px] text-[#0088CC] cursor-pointer hover:text-[#006699]">
                      Добавить из каталога каналов
                    </summary>
                    <div className="mt-3 grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto p-2 bg-[#FAFAFA] rounded-xl">
                      {TELEGRAM_CATEGORIES.map((cat) => {
                        const channels = TELEGRAM_CHANNEL_PRESETS[cat.value] || []
                        const selectedInCat = channels.filter(c => telegramChannels.includes(c.username)).length
                        return (
                          <div key={cat.value} className="space-y-1">
                            <div className="text-[12px] font-medium text-[#666666] flex items-center gap-1">
                              <span>{cat.icon}</span>
                              <span>{cat.label}</span>
                              {selectedInCat > 0 && (
                                <span className="ml-auto bg-[#0088CC] text-white px-1.5 py-0.5 rounded text-[10px]">
                                  {selectedInCat}
                                </span>
                              )}
                            </div>
                            {channels.slice(0, 5).map((ch) => (
                              <button
                                key={ch.username}
                                type="button"
                                onClick={() => toggleChannel(ch.username)}
                                className={`w-full text-left px-2 py-1 rounded text-[12px] transition-colors ${
                                  telegramChannels.includes(ch.username)
                                    ? 'bg-[#0088CC]/20 text-[#0088CC]'
                                    : 'hover:bg-[#E5E5EA] text-[#000000]'
                                }`}
                              >
                                @{ch.username}
                              </button>
                            ))}
                          </div>
                        )
                      })}
                    </div>
                  </details>
                </div>
              </>
            )}

            {/* News Query Editor */}
            {source.type === 'news_query' && (
              <>
                {/* Keywords */}
                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-[#666666]">
                    Ключевые слова
                  </label>
                  <Input
                    value={newsKeywords}
                    onChange={(e) => setNewsKeywords(e.target.value)}
                    placeholder="технологии, бизнес, AI..."
                  />
                  <p className="text-[12px] text-[#8E8E93]">
                    Через запятую. Используется для поиска в Brave Search
                  </p>
                </div>

                {/* Freshness */}
                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-[#666666]">
                    Период
                  </label>
                  <select
                    value={newsFreshness}
                    onChange={(e) => setNewsFreshness(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-lg border border-[#E5E5EA] bg-white text-[14px]"
                  >
                    {FRESHNESS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                {/* RSS Sources */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-[13px] font-medium text-[#666666]">
                      RSS источники ({newsRssUrls.length})
                    </label>
                  </div>

                  {newsRssUrls.length > 0 && (
                    <div className="space-y-1 max-h-[150px] overflow-y-auto p-2 bg-[#FAFAFA] rounded-xl">
                      {newsRssUrls.map((url) => {
                        // Find name from presets
                        const preset = Object.values(PRESET_RSS_SOURCES).find(p => p.url === url)
                        return (
                          <div
                            key={url}
                            className="flex items-center justify-between px-2 py-1.5 bg-white rounded-lg border border-[#E5E5EA]"
                          >
                            <span className="text-[13px] text-[#000000] truncate">
                              {preset?.name || url}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleRss(url)}
                              className="ml-2 text-[#8E8E93] hover:text-[#EF5350]"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Add custom RSS */}
                  <div className="flex gap-2">
                    <Input
                      value={customRssUrl}
                      onChange={(e) => setCustomRssUrl(e.target.value)}
                      placeholder="https://example.com/rss.xml"
                      type="url"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addCustomRss()
                        }
                      }}
                    />
                    <Button type="button" variant="outline" onClick={addCustomRss}>
                      Добавить
                    </Button>
                  </div>

                  {/* Quick add from presets */}
                  <details className="group">
                    <summary className="text-[13px] text-[#0088CC] cursor-pointer hover:text-[#006699]">
                      Добавить из каталога RSS
                    </summary>
                    <div className="mt-3 grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto p-2 bg-[#FAFAFA] rounded-xl">
                      {Object.entries(PRESET_RSS_SOURCES).map(([key, rss]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleRss(rss.url)}
                          className={`text-left p-2 rounded-lg text-[13px] transition-colors ${
                            newsRssUrls.includes(rss.url)
                              ? 'bg-[#0088CC]/20 text-[#0088CC]'
                              : 'hover:bg-[#E5E5EA] text-[#000000]'
                          }`}
                        >
                          {rss.name}
                        </button>
                      ))}
                    </div>
                  </details>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-[#E5E5EA] flex-shrink-0">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Отмена
              </Button>
              <Button
                type="submit"
                isLoading={isSubmitting}
                disabled={!canSubmit}
                className="flex-1"
              >
                Сохранить
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
