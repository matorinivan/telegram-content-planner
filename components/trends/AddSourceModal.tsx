'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import {
  PRESET_RSS_SOURCES,
  TELEGRAM_CHANNEL_PRESETS,
  TELEGRAM_CATEGORIES,
  SearchMode,
} from '@/lib/trends'

type TabType = 'news' | 'telegram'

interface AddSourceModalProps {
  onClose: () => void
  onSuccess: () => void
}

const SEARCH_MODES: { value: SearchMode; label: string; description: string }[] = [
  { value: 'exact', label: 'Точная фраза', description: '"двери казани"' },
  { value: 'all', label: 'Все слова', description: 'AND логика' },
  { value: 'any', label: 'Любое слово', description: 'OR логика' },
]

const FRESHNESS_OPTIONS = [
  { value: 'pd', label: 'За день' },
  { value: 'pw', label: 'За неделю' },
  { value: 'pm', label: 'За месяц' },
  { value: 'py', label: 'За год' },
]

const RSS_CATEGORIES = {
  local: 'Локальные новости',
  tech: 'Технологии',
  business: 'Бизнес',
  news: 'Общие новости',
  auto: 'Авто',
  realty: 'Недвижимость',
}

export function AddSourceModal({ onClose, onSuccess }: AddSourceModalProps) {
  // Tab state
  const [activeTab, setActiveTab] = useState<TabType>('news')

  // Brave Search state
  const [keywords, setKeywords] = useState('')
  const [searchMode, setSearchMode] = useState<SearchMode>('exact')
  const [freshness, setFreshness] = useState('pw')
  const [region, setRegion] = useState('RU')
  const [excludeWords, setExcludeWords] = useState('')

  // RSS state (multi-select)
  const [selectedRssSources, setSelectedRssSources] = useState<Set<string>>(new Set())
  const [customRssUrl, setCustomRssUrl] = useState('')

  // Telegram state
  const [telegramQueryName, setTelegramQueryName] = useState('')
  const [telegramCategory, setTelegramCategory] = useState('tech')
  const [selectedTelegramChannels, setSelectedTelegramChannels] = useState<Set<string>>(new Set())
  const [customTelegramUsername, setCustomTelegramUsername] = useState('')
  const [telegramKeywords, setTelegramKeywords] = useState('')
  const [telegramFreshness, setTelegramFreshness] = useState('pw')

  // News query name
  const [newsQueryName, setNewsQueryName] = useState('')

  // City for news search
  const [city, setCity] = useState('')

  // Common state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Toggle RSS source selection
  const toggleRssSource = (key: string) => {
    setSelectedRssSources((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  // Toggle Telegram channel selection
  const toggleTelegramChannel = (username: string) => {
    setSelectedTelegramChannels((prev) => {
      const next = new Set(prev)
      if (next.has(username)) {
        next.delete(username)
      } else {
        next.add(username)
      }
      return next
    })
  }

  // Select/Deselect all Telegram channels in current category
  const toggleAllTelegramChannels = () => {
    const currentUsernames = currentTelegramChannels.map(c => c.username)
    const allSelected = currentUsernames.every(u => selectedTelegramChannels.has(u))

    if (allSelected) {
      // Deselect all in current category
      setSelectedTelegramChannels(prev => {
        const next = new Set(prev)
        currentUsernames.forEach(u => next.delete(u))
        return next
      })
    } else {
      // Select all in current category
      setSelectedTelegramChannels(prev => {
        const next = new Set(prev)
        currentUsernames.forEach(u => next.add(u))
        return next
      })
    }
  }

  // Select/Deselect all RSS sources
  const allRssKeys = Object.keys(PRESET_RSS_SOURCES)
  const allRssSelected = allRssKeys.length > 0 && allRssKeys.every(key => selectedRssSources.has(key))

  const toggleAllRssSources = () => {
    if (allRssSelected) {
      // Deselect all
      setSelectedRssSources(new Set())
    } else {
      // Select all
      setSelectedRssSources(new Set(allRssKeys))
    }
  }

  // Check if current tab has valid data for submission
  const canSubmit = useMemo(() => {
    if (activeTab === 'news') {
      // News tab: need query name AND (keywords or RSS sources)
      const hasName = newsQueryName.trim().length > 0
      const hasKeywords = keywords.trim().length > 0
      const hasRss = selectedRssSources.size > 0 || customRssUrl.trim().length > 0
      return hasName && (hasKeywords || hasRss)
    } else {
      // Telegram tab: need query name and at least one channel
      const hasName = telegramQueryName.trim().length > 0
      const hasChannels = selectedTelegramChannels.size > 0 || customTelegramUsername.trim().length > 0
      return hasName && hasChannels
    }
  }, [activeTab, newsQueryName, keywords, selectedRssSources, customRssUrl, telegramQueryName, selectedTelegramChannels, customTelegramUsername])

  // Count selected sources for display
  const selectedChannelsCount = selectedTelegramChannels.size + (customTelegramUsername.trim() ? 1 : 0)
  const selectedNewsSourcesCount = selectedRssSources.size + (customRssUrl.trim() ? 1 : 0) + (keywords.trim() ? 1 : 0)

  // Get current Telegram channels for selected category
  const currentTelegramChannels = TELEGRAM_CHANNEL_PRESETS[telegramCategory] || []

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!canSubmit) {
      if (activeTab === 'telegram') {
        if (!telegramQueryName.trim()) {
          setError('Введите название запроса')
        } else {
          setError('Выберите хотя бы один канал')
        }
      } else {
        if (!newsQueryName.trim()) {
          setError('Введите название запроса')
        } else {
          setError('Введите ключевые слова или выберите RSS источники')
        }
      }
      return
    }

    setIsSubmitting(true)

    try {
      const sources: Array<{
        name: string
        type: 'news_query' | 'telegram_query'
        config: any
      }> = []

      if (activeTab === 'news') {
        // NEWS TAB: Create ONE news_query with all settings

        // Collect RSS URLs
        const rssUrls: string[] = []
        for (const presetKey of selectedRssSources) {
          const preset = PRESET_RSS_SOURCES[presetKey as keyof typeof PRESET_RSS_SOURCES]
          if (preset) {
            rssUrls.push(preset.url)
          }
        }

        // Add custom RSS URL if provided
        if (customRssUrl.trim()) {
          try {
            new URL(customRssUrl) // validate URL
            rssUrls.push(customRssUrl)
          } catch {
            setError('Некорректный URL для RSS')
            setIsSubmitting(false)
            return
          }
        }

        const keywordsList = keywords.split(',').map((k) => k.trim()).filter(Boolean)

        // Create ONE news_query source
        sources.push({
          name: newsQueryName.trim(),
          type: 'news_query',
          config: {
            keywords: keywordsList.length > 0 ? keywordsList : undefined,
            searchMode: keywordsList.length > 0 ? searchMode : undefined,
            freshness,
            region,
            city: city.trim() || undefined,
            excludeWords: excludeWords.split(',').map((w) => w.trim()).filter(Boolean),
            rssUrls: rssUrls.length > 0 ? rssUrls : undefined,
          },
        })
      } else {
        // TELEGRAM TAB: Create ONE query with multiple channels

        // Collect all channel usernames
        const channels: string[] = [...selectedTelegramChannels]

        // Add custom channel if provided
        if (customTelegramUsername.trim()) {
          const cleanUsername = customTelegramUsername.replace('@', '').trim()
          if (!channels.includes(cleanUsername)) {
            channels.push(cleanUsername)
          }
        }

        const telegramKeywordsList = telegramKeywords.split(',').map((k) => k.trim()).filter(Boolean)

        // Create ONE telegram_query source
        sources.push({
          name: telegramQueryName.trim(),
          type: 'telegram_query',
          config: {
            channels,
            keywords: telegramKeywordsList.length > 0 ? telegramKeywordsList : undefined,
            freshness: telegramFreshness,
          },
        })
      }

      // Send batch request
      const res = await fetch('/api/trends/sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sources }),
      })

      const data = await res.json()

      if (data.success) {
        onSuccess()
      } else {
        setError(data.error || 'Ошибка создания источников')
      }
    } catch (err) {
      setError('Ошибка сети')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-[#E5E5EA] flex-shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#000000]">
              Добавить источники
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

          {/* Tabs */}
          <div className="flex gap-2 mt-4">
            <button
              type="button"
              onClick={() => setActiveTab('news')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === 'news'
                  ? 'bg-[#0088CC] text-white'
                  : 'bg-[#F5F5F5] text-[#666666] hover:bg-[#EBEBEB]'
              }`}
            >
              <span>📰</span>
              <span>Новости</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('telegram')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === 'telegram'
                  ? 'bg-[#0088CC] text-white'
                  : 'bg-[#F5F5F5] text-[#666666] hover:bg-[#EBEBEB]'
              }`}
            >
              <span>📱</span>
              <span>Telegram</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {error && (
              <div className="p-4 bg-[#EF5350]/10 border border-[#EF5350]/20 rounded-xl text-[#EF5350] text-sm">
                {error}
              </div>
            )}

            {/* NEWS TAB */}
            {activeTab === 'news' && (
              <>
                {/* Query name */}
                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-[#666666]">
                    Название запроса <span className="text-[#EF5350]">*</span>
                  </label>
                  <Input
                    placeholder="Например: Новости IT, Локальные события..."
                    value={newsQueryName}
                    onChange={(e) => setNewsQueryName(e.target.value)}
                  />
                  <p className="text-[12px] text-[#8E8E93]">
                    Это название будет отображаться в списке ваших запросов
                  </p>
                </div>

                {/* Brave Search Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🔍</span>
                    <h3 className="font-semibold text-[#000000]">Поиск по ключевым словам</h3>
                  </div>

                  <Input
                    placeholder="двери, казань, ремонт"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                  />

                  {/* Search Mode */}
                  <div className="flex flex-wrap gap-2">
                    {SEARCH_MODES.map((mode) => (
                      <button
                        key={mode.value}
                        type="button"
                        onClick={() => setSearchMode(mode.value)}
                        className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                          searchMode === mode.value
                            ? 'bg-[#0088CC] text-white'
                            : 'bg-[#F5F5F5] text-[#666666] hover:bg-[#EBEBEB]'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[13px] font-medium mb-1 text-[#666666]">
                        Регион
                      </label>
                      <select
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className="w-full h-[40px] px-3 rounded-lg border border-[#E5E5EA] bg-white text-[14px]"
                      >
                        <option value="RU">Россия</option>
                        <option value="US">США</option>
                        <option value="GB">Великобритания</option>
                        <option value="ALL">Все регионы</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium mb-1 text-[#666666]">
                        Период
                      </label>
                      <select
                        value={freshness}
                        onChange={(e) => setFreshness(e.target.value)}
                        className="w-full h-[40px] px-3 rounded-lg border border-[#E5E5EA] bg-white text-[14px]"
                      >
                        {FRESHNESS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <Input
                    placeholder="Город: Казань, Москва..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />

                  <Input
                    placeholder="Исключить слова: москва, спб"
                    value={excludeWords}
                    onChange={(e) => setExcludeWords(e.target.value)}
                  />
                </div>

                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-[#E5E5EA]" />
                  <span className="text-[12px] text-[#8E8E93]">и/или</span>
                  <div className="flex-1 h-px bg-[#E5E5EA]" />
                </div>

                {/* RSS Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📡</span>
                      <h3 className="font-semibold text-[#000000]">RSS источники</h3>
                      {selectedRssSources.size > 0 && (
                        <span className="px-2 py-0.5 bg-[#0088CC] text-white text-[12px] rounded-full">
                          {selectedRssSources.size}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={toggleAllRssSources}
                      className="text-[13px] text-[#0088CC] hover:text-[#006699] font-medium transition-colors"
                    >
                      {allRssSelected ? 'Снять все' : 'Выбрать все'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto">
                    {Object.entries(PRESET_RSS_SOURCES).map(([key, source]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleRssSource(key)}
                        className={`p-3 text-left rounded-xl border-2 transition-all ${
                          selectedRssSources.has(key)
                            ? 'border-[#0088CC] bg-[#F0F8FF]'
                            : 'border-[#E5E5EA] hover:border-[#CCCCCC]'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div className={`w-5 h-5 rounded flex-shrink-0 flex items-center justify-center border-2 ${
                            selectedRssSources.has(key)
                              ? 'border-[#0088CC] bg-[#0088CC]'
                              : 'border-[#CCCCCC]'
                          }`}>
                            {selectedRssSources.has(key) && (
                              <svg className="w-3 h-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-[13px] text-[#000000] truncate">{source.name}</div>
                            <div className="text-[11px] text-[#8E8E93]">
                              {RSS_CATEGORIES[source.category as keyof typeof RSS_CATEGORIES]}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <Input
                    placeholder="Или свой RSS URL: https://example.com/feed.xml"
                    value={customRssUrl}
                    onChange={(e) => setCustomRssUrl(e.target.value)}
                    type="url"
                  />
                </div>
              </>
            )}

            {/* TELEGRAM TAB */}
            {activeTab === 'telegram' && (
              <>
                {/* Query name */}
                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-[#666666]">
                    Название запроса <span className="text-[#EF5350]">*</span>
                  </label>
                  <Input
                    placeholder="Например: AI новости, Бизнес тренды..."
                    value={telegramQueryName}
                    onChange={(e) => setTelegramQueryName(e.target.value)}
                  />
                  <p className="text-[12px] text-[#8E8E93]">
                    Это название будет отображаться в списке ваших запросов
                  </p>
                </div>

                {/* Category selector */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📢</span>
                    <h3 className="font-semibold text-[#000000]">Выберите тематику</h3>
                  </div>

                  <div className="grid grid-cols-4 gap-2 max-h-[180px] overflow-y-auto">
                    {TELEGRAM_CATEGORIES.map((cat) => (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => {
                          setTelegramCategory(cat.value)
                          // Don't clear selection - allow multi-category selection
                        }}
                        className={`px-3 py-2 rounded-lg text-[13px] font-medium transition-all flex items-center gap-1.5 ${
                          telegramCategory === cat.value
                            ? 'bg-[#0088CC] text-white'
                            : 'bg-[#F5F5F5] text-[#666666] hover:bg-[#EBEBEB]'
                        }`}
                      >
                        <span>{cat.icon}</span>
                        <span className="truncate">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Keywords and Period filters */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🔍</span>
                    <h3 className="font-semibold text-[#000000]">Фильтры поиска</h3>
                  </div>

                  <Input
                    placeholder="Ключевые слова: бизнес, стартап, инвестиции"
                    value={telegramKeywords}
                    onChange={(e) => setTelegramKeywords(e.target.value)}
                  />
                  <p className="text-[12px] text-[#8E8E93] -mt-2">
                    Поиск публикаций в каналах по этим словам
                  </p>

                  <div>
                    <label className="block text-[13px] font-medium mb-1 text-[#666666]">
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
                </div>

                {/* Recommended channels */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-[#000000]">Рекомендуемые каналы</h3>
                      {selectedTelegramChannels.size > 0 && (
                        <span className="px-2 py-0.5 bg-[#0088CC] text-white text-[12px] rounded-full">
                          {selectedTelegramChannels.size}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={toggleAllTelegramChannels}
                      className="text-[13px] text-[#0088CC] hover:text-[#006699] font-medium transition-colors"
                    >
                      {currentTelegramChannels.every(c => selectedTelegramChannels.has(c.username))
                        ? 'Снять все'
                        : 'Выбрать все'}
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[250px] overflow-y-auto">
                    {currentTelegramChannels.map((channel) => (
                      <button
                        key={channel.username}
                        type="button"
                        onClick={() => toggleTelegramChannel(channel.username)}
                        className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                          selectedTelegramChannels.has(channel.username)
                            ? 'border-[#0088CC] bg-[#F0F8FF]'
                            : 'border-[#E5E5EA] hover:border-[#CCCCCC]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded flex-shrink-0 flex items-center justify-center border-2 ${
                            selectedTelegramChannels.has(channel.username)
                              ? 'border-[#0088CC] bg-[#0088CC]'
                              : 'border-[#CCCCCC]'
                          }`}>
                            {selectedTelegramChannels.has(channel.username) && (
                              <svg className="w-3 h-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-[#000000]">@{channel.username}</div>
                            <div className="text-[13px] text-[#8E8E93]">
                              {channel.name} • {channel.subscribers} подписчиков
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom channel input */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#8E8E93]">
                    <div className="flex-1 h-px bg-[#E5E5EA]" />
                    <span className="text-[12px]">или добавьте свой</span>
                    <div className="flex-1 h-px bg-[#E5E5EA]" />
                  </div>

                  <Input
                    placeholder="@username"
                    value={customTelegramUsername}
                    onChange={(e) => setCustomTelegramUsername(e.target.value)}
                  />
                  <p className="text-[12px] text-[#8E8E93]">
                    Канал должен быть публичным с включённой историей сообщений.
                    Проверить можно по ссылке t.me/s/username — если показываются посты, канал подходит.
                  </p>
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
                {activeTab === 'telegram'
                  ? `Создать запрос${selectedChannelsCount > 0 ? ` (${selectedChannelsCount} каналов)` : ''}`
                  : `Создать запрос${selectedNewsSourcesCount > 0 ? ` (${selectedNewsSourcesCount} источн.)` : ''}`}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
