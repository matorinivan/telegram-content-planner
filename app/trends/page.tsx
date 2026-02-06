'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/Button'
import { TrendCard } from '@/components/trends/TrendCard'
import { AddSourceModal } from '@/components/trends/AddSourceModal'
import { EditSourceModal } from '@/components/trends/EditSourceModal'
import { CreatePostFromTrendModal } from '@/components/trends/CreatePostFromTrendModal'

interface TrendSource {
  id: string
  name: string
  type: string
  isActive: boolean
  lastFetched: string | null
  config?: Record<string, any>
  _count?: { trends: number }
}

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

// Get icon for source type
function getSourceIcon(type: string): string {
  switch (type) {
    case 'brave_search':
      return '🔍'
    case 'rss':
      return '📡'
    case 'telegram_channel':
      return '📱'
    case 'telegram_query':
      return '📱'
    case 'news_query':
      return '📰'
    default:
      return '📁'
  }
}

export default function TrendsPage() {
  const [trends, setTrends] = useState<Trend[]>([])
  const [sources, setSources] = useState<TrendSource[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Selected source for viewing
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null)
  const [showOnlyNew, setShowOnlyNew] = useState(false)

  // Bulk selection
  const [checkedSources, setCheckedSources] = useState<Set<string>>(new Set())
  const [isDeleting, setIsDeleting] = useState(false)

  // Modals
  const [showAddSource, setShowAddSource] = useState(false)
  const [editingSource, setEditingSource] = useState<TrendSource | null>(null)
  const [selectedTrendForPost, setSelectedTrendForPost] = useState<Trend | null>(null)

  // Check if all sources are selected
  const allSelected = sources.length > 0 && checkedSources.size === sources.length

  // Check if some (but not all) are selected
  const someSelected = checkedSources.size > 0 && checkedSources.size < sources.length

  // Toggle single source selection
  const toggleSourceCheck = (sourceId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setCheckedSources((prev) => {
      const next = new Set(prev)
      if (next.has(sourceId)) {
        next.delete(sourceId)
      } else {
        next.add(sourceId)
      }
      return next
    })
  }

  // Toggle all sources
  const toggleAllSources = () => {
    if (allSelected) {
      setCheckedSources(new Set())
    } else {
      setCheckedSources(new Set(sources.map((s) => s.id)))
    }
  }

  // Count new trends per source
  const newTrendsCount = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const trend of trends) {
      if (!trend.isUsed) {
        counts[trend.source.id] = (counts[trend.source.id] || 0) + 1
      }
    }
    return counts
  }, [trends])

  // Total new trends count
  const totalNewTrends = useMemo(() => {
    return trends.filter((t) => !t.isUsed).length
  }, [trends])

  // Filtered trends based on selected source
  const filteredTrends = useMemo(() => {
    let result = trends
    if (selectedSourceId) {
      result = result.filter((t) => t.source.id === selectedSourceId)
    }
    if (showOnlyNew) {
      result = result.filter((t) => !t.isUsed)
    }
    return result
  }, [trends, selectedSourceId, showOnlyNew])

  // Get selected source name
  const selectedSourceName = useMemo(() => {
    if (!selectedSourceId) return 'Все тренды'
    const source = sources.find((s) => s.id === selectedSourceId)
    return source?.name || 'Запрос'
  }, [selectedSourceId, sources])

  // Fetch sources
  const fetchSources = useCallback(async () => {
    try {
      const res = await fetch('/api/trends/sources')
      const data = await res.json()
      if (data.success) {
        setSources(data.data)
      }
    } catch (error) {
      console.error('Error fetching sources:', error)
    }
  }, [])

  // Fetch all trends
  const fetchTrends = useCallback(async () => {
    try {
      const res = await fetch('/api/trends')
      const data = await res.json()
      if (data.success) {
        setTrends(data.data.trends)
      }
    } catch (error) {
      console.error('Error fetching trends:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Manual refresh - only selected source or all if none selected
  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      const res = await fetch('/api/trends/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceId: selectedSourceId || undefined,
        }),
      })
      const data = await res.json()
      if (data.success) {
        console.log(`Refreshed: ${data.fetched} new trends${selectedSourceId ? ' for selected source' : ''}`)
      }
      await fetchTrends()
      await fetchSources()
    } catch (error) {
      console.error('Error refreshing trends:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  // Initial load
  useEffect(() => {
    fetchSources()
    fetchTrends()
  }, [fetchSources, fetchTrends])

  // Handle source added
  const handleSourceAdded = () => {
    fetchSources()
    setShowAddSource(false)
  }

  // Handle summarize
  const handleSummarize = async (trendId: string) => {
    try {
      const res = await fetch(`/api/trends/${trendId}/summarize`, {
        method: 'POST',
      })
      const data = await res.json()
      if (data.success) {
        setTrends((prev) =>
          prev.map((t) =>
            t.id === trendId
              ? { ...t, summary: data.data.summary, category: data.data.category }
              : t
          )
        )
      }
    } catch (error) {
      console.error('Error summarizing trend:', error)
    }
  }

  // Delete single source
  const handleDeleteSource = async (sourceId: string) => {
    if (!confirm('Удалить этот запрос и все его тренды?')) return

    try {
      const res = await fetch(`/api/trends/sources/${sourceId}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        if (selectedSourceId === sourceId) {
          setSelectedSourceId(null)
        }
        setCheckedSources((prev) => {
          const next = new Set(prev)
          next.delete(sourceId)
          return next
        })
        fetchSources()
        fetchTrends()
      }
    } catch (error) {
      console.error('Error deleting source:', error)
    }
  }

  // Delete selected sources (bulk)
  const handleDeleteSelected = async () => {
    if (checkedSources.size === 0) return

    const count = checkedSources.size
    if (!confirm(`Удалить ${count} запрос(ов) и все их тренды?`)) return

    setIsDeleting(true)
    try {
      const res = await fetch('/api/trends/sources/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(checkedSources) }),
      })

      if (res.ok) {
        // Clear selection if currently selected source was deleted
        if (selectedSourceId && checkedSources.has(selectedSourceId)) {
          setSelectedSourceId(null)
        }
        setCheckedSources(new Set())
        fetchSources()
        fetchTrends()
      }
    } catch (error) {
      console.error('Error deleting sources:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-80px)]">
      {/* Presets Sidebar */}
      <aside className="w-72 flex-shrink-0 border-r border-[#E5E5EA] bg-[#FAFAFA] flex flex-col">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-[#E5E5EA]">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[#000000] flex items-center gap-2">
              <span>📋</span>
              <span>Мои запросы</span>
            </h2>
            {sources.length > 0 && (
              <label className="flex items-center gap-1.5 cursor-pointer text-[12px] text-[#8E8E93] hover:text-[#666666]">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected
                  }}
                  onChange={toggleAllSources}
                  className="w-4 h-4 rounded border-[#CCCCCC] text-[#0088CC] focus:ring-[#0088CC]"
                />
                <span>Все</span>
              </label>
            )}
          </div>
          <p className="text-[12px] text-[#8E8E93] mt-1">
            Созданные вами пресеты для парсинга
          </p>

          {/* Bulk actions */}
          {checkedSources.size > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <span className="text-[12px] text-[#666666]">
                Выбрано: {checkedSources.size}
              </span>
              <button
                onClick={handleDeleteSelected}
                disabled={isDeleting}
                className="text-[12px] text-[#EF5350] hover:text-[#D32F2F] font-medium disabled:opacity-50"
              >
                {isDeleting ? 'Удаление...' : 'Удалить'}
              </button>
              <button
                onClick={() => setCheckedSources(new Set())}
                className="text-[12px] text-[#8E8E93] hover:text-[#666666]"
              >
                Отмена
              </button>
            </div>
          )}
        </div>

        {/* Presets List */}
        <div className="flex-1 overflow-y-auto p-2">
          {/* All Trends */}
          <button
            onClick={() => setSelectedSourceId(null)}
            className={`w-full text-left px-3 py-3 rounded-xl mb-2 transition-all ${
              selectedSourceId === null
                ? 'bg-[#0088CC] text-white'
                : 'hover:bg-[#EBEBEB] text-[#000000]'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">📊</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium">Все тренды</div>
                <div
                  className={`text-xs ${
                    selectedSourceId === null ? 'text-white/70' : 'text-[#8E8E93]'
                  }`}
                >
                  {trends.length} трендов
                  {totalNewTrends > 0 && ` • ${totalNewTrends} новых`}
                </div>
              </div>
            </div>
          </button>

          {/* Divider */}
          {sources.length > 0 && (
            <div className="px-3 py-2 text-[11px] font-medium text-[#8E8E93] uppercase tracking-wide">
              Запросы
            </div>
          )}

          {/* Individual Presets */}
          {sources.map((source) => {
            const newCount = newTrendsCount[source.id] || 0
            const totalCount = source._count?.trends || 0
            const isViewing = selectedSourceId === source.id
            const isChecked = checkedSources.has(source.id)

            return (
              <div
                key={source.id}
                className={`group relative rounded-xl mb-1 transition-all ${
                  isViewing ? 'bg-[#0088CC]' : 'hover:bg-[#EBEBEB]'
                }`}
              >
                <div className="flex items-center">
                  {/* Checkbox */}
                  <div
                    className="pl-3 py-3 cursor-pointer"
                    onClick={(e) => toggleSourceCheck(source.id, e)}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className={`w-4 h-4 rounded border-2 cursor-pointer ${
                        isViewing
                          ? 'border-white/50 text-white bg-transparent'
                          : 'border-[#CCCCCC] text-[#0088CC]'
                      } focus:ring-[#0088CC]`}
                    />
                  </div>

                  {/* Source button */}
                  <button
                    onClick={() => setSelectedSourceId(source.id)}
                    className={`flex-1 text-left px-2 py-3 ${
                      isViewing ? 'text-white' : 'text-[#000000]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getSourceIcon(source.type)}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate pr-6 text-[14px]">
                          {source.name}
                        </div>
                        <div
                          className={`text-xs flex items-center gap-2 ${
                            isViewing ? 'text-white/70' : 'text-[#8E8E93]'
                          }`}
                        >
                          <span>{totalCount} трендов</span>
                          {newCount > 0 && (
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                                isViewing
                                  ? 'bg-white text-[#0088CC]'
                                  : 'bg-[#0088CC] text-white'
                              }`}
                            >
                              +{newCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Action buttons on hover */}
                  <div className="flex items-center mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {/* Edit button - only for editable types */}
                    {(source.type === 'telegram_query' || source.type === 'news_query') && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setEditingSource(source)
                        }}
                        className={`p-1.5 rounded-lg ${
                          isViewing
                            ? 'hover:bg-white/20 text-white'
                            : 'hover:bg-[#E5E5EA] text-[#8E8E93]'
                        }`}
                        title="Редактировать запрос"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                    )}

                    {/* Delete button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteSource(source.id)
                      }}
                      className={`p-1.5 rounded-lg ${
                        isViewing
                          ? 'hover:bg-white/20 text-white'
                          : 'hover:bg-[#E5E5EA] text-[#8E8E93]'
                      }`}
                      title="Удалить запрос"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}

          {/* Empty state */}
          {sources.length === 0 && !isLoading && (
            <div className="text-center py-8 px-4">
              <div className="w-12 h-12 mx-auto mb-3 bg-[#E5E5EA] rounded-full flex items-center justify-center">
                <span className="text-2xl">📋</span>
              </div>
              <p className="text-[13px] text-[#8E8E93]">
                Создайте запрос для парсинга трендов
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 p-6 border-b border-[#E5E5EA] bg-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-[#000000]">
                {selectedSourceName}
              </h1>
              <p className="text-sm text-[#8E8E93] mt-0.5">
                {filteredTrends.length} трендов
                {showOnlyNew && ' (только новые)'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOnlyNew}
                  onChange={(e) => setShowOnlyNew(e.target.checked)}
                  className="w-4 h-4 rounded border-[#E5E5EA] text-[#0088CC] focus:ring-[#0088CC]"
                />
                <span className="text-sm text-[#000000]">Только новые</span>
              </label>
              <Button
                variant="outline"
                onClick={handleRefresh}
                isLoading={isRefreshing}
                className="text-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Обновить
              </Button>
              <Button onClick={() => setShowAddSource(true)} className="text-sm">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Создать запрос
              </Button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Loading state */}
          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-2 border-[#0088CC] border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Empty state - no sources */}
          {!isLoading && sources.length === 0 && (
            <div className="text-center py-16 bg-[#FAFAFA] rounded-2xl border border-[#E5E5EA]">
              <div className="w-16 h-16 mx-auto mb-4 bg-[#0088CC]/10 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-[#0088CC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-[#000000] mb-2">
                Создайте первый запрос
              </h3>
              <p className="text-[#8E8E93] mb-6 max-w-md mx-auto">
                Настройте источники для автоматического сбора актуальных новостей и трендов
              </p>
              <Button onClick={() => setShowAddSource(true)}>
                Создать запрос
              </Button>
            </div>
          )}

          {/* Empty state - no trends */}
          {!isLoading && sources.length > 0 && filteredTrends.length === 0 && (
            <div className="text-center py-16 bg-[#FAFAFA] rounded-2xl border border-[#E5E5EA]">
              <h3 className="text-lg font-medium text-[#000000] mb-2">
                Нет трендов
              </h3>
              <p className="text-[#8E8E93] mb-6">
                Нажмите &quot;Обновить&quot; чтобы загрузить тренды
              </p>
              <Button onClick={handleRefresh} isLoading={isRefreshing}>
                Загрузить тренды
              </Button>
            </div>
          )}

          {/* Trends list */}
          {!isLoading && filteredTrends.length > 0 && (
            <div className="grid gap-4 max-w-4xl">
              {filteredTrends.map((trend) => (
                <TrendCard
                  key={trend.id}
                  trend={trend}
                  onSummarize={() => handleSummarize(trend.id)}
                  onCreatePost={() => setSelectedTrendForPost(trend)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Add Source Modal */}
      {showAddSource && (
        <AddSourceModal
          onClose={() => setShowAddSource(false)}
          onSuccess={handleSourceAdded}
        />
      )}

      {/* Create Post Modal */}
      {selectedTrendForPost && (
        <CreatePostFromTrendModal
          trend={selectedTrendForPost}
          onClose={() => setSelectedTrendForPost(null)}
          onSuccess={() => {
            setSelectedTrendForPost(null)
            fetchTrends()
          }}
        />
      )}

      {/* Edit Source Modal */}
      {editingSource && (
        <EditSourceModal
          source={editingSource}
          onClose={() => setEditingSource(null)}
          onSuccess={() => {
            setEditingSource(null)
            fetchSources()
          }}
        />
      )}
    </div>
  )
}
