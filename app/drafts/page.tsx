'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/Button'
import { formatDistanceToNow, format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface Channel {
  id: string
  username: string
  title: string
}

interface Draft {
  id: string
  content: string
  mediaUrl: string | null
  mediaType: string | null
  scheduledAt: string | null
  createdAt: string
  updatedAt: string
  channel: Channel
}

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [channels, setChannels] = useState<Channel[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedDraft, setSelectedDraft] = useState<Draft | null>(null)
  const [isEditing, setIsEditing] = useState(false)

  // Edit form state
  const [editContent, setEditContent] = useState('')
  const [editChannelId, setEditChannelId] = useState('')
  const [editScheduledDate, setEditScheduledDate] = useState('')
  const [editScheduledTime, setEditScheduledTime] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const fetchDrafts = useCallback(async () => {
    try {
      const res = await fetch('/api/posts?status=DRAFT')
      const data = await res.json()
      if (data.success) {
        setDrafts(data.data)
      }
    } catch (error) {
      console.error('Error fetching drafts:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchChannels = useCallback(async () => {
    try {
      const res = await fetch('/api/channels')
      const data = await res.json()
      if (data.success) {
        setChannels(data.data)
      }
    } catch (error) {
      console.error('Error fetching channels:', error)
    }
  }, [])

  useEffect(() => {
    fetchDrafts()
    fetchChannels()
  }, [fetchDrafts, fetchChannels])

  const handleEdit = (draft: Draft) => {
    setSelectedDraft(draft)
    setEditContent(draft.content)
    setEditChannelId(draft.channel.id)
    if (draft.scheduledAt) {
      const date = new Date(draft.scheduledAt)
      setEditScheduledDate(format(date, 'yyyy-MM-dd'))
      setEditScheduledTime(format(date, 'HH:mm'))
    } else {
      setEditScheduledDate('')
      setEditScheduledTime('')
    }
    setIsEditing(true)
  }

  const handleSave = async (publish: boolean = false) => {
    if (!selectedDraft) return
    setIsSaving(true)

    try {
      let scheduledAt = null
      if (editScheduledDate && editScheduledTime) {
        scheduledAt = new Date(`${editScheduledDate}T${editScheduledTime}:00`).toISOString()
      }

      const res = await fetch(`/api/posts/${selectedDraft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: editContent,
          channelId: editChannelId,
          scheduledAt,
          status: publish ? 'SCHEDULED' : 'DRAFT',
        }),
      })

      const data = await res.json()
      if (data.success) {
        setIsEditing(false)
        setSelectedDraft(null)
        fetchDrafts()
      }
    } catch (error) {
      console.error('Error saving draft:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (draftId: string) => {
    if (!confirm('Удалить черновик?')) return

    try {
      const res = await fetch(`/api/posts/${draftId}`, {
        method: 'DELETE',
      })

      const data = await res.json()
      if (data.success) {
        fetchDrafts()
      }
    } catch (error) {
      console.error('Error deleting draft:', error)
    }
  }

  const handlePublishNow = async (draft: Draft) => {
    if (!confirm('Опубликовать пост сейчас?')) return
    setIsSaving(true)

    try {
      // First update to SCHEDULED
      await fetch(`/api/posts/${draft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'SCHEDULED',
          scheduledAt: new Date().toISOString(),
        }),
      })

      // Then trigger publish
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: draft.id }),
      })

      const data = await res.json()
      if (data.success) {
        fetchDrafts()
      }
    } catch (error) {
      console.error('Error publishing:', error)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-[#000000]">Черновики</h1>
          <p className="text-[#8E8E93] mt-1">
            Сохранённые посты для последующей публикации
          </p>
        </div>
        <div className="text-[15px] text-[#8E8E93]">
          {drafts.length} {drafts.length === 1 ? 'черновик' : drafts.length < 5 ? 'черновика' : 'черновиков'}
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-[#0088CC] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Empty state */}
      {!isLoading && drafts.length === 0 && (
        <div className="text-center py-16 bg-[#FAFAFA] rounded-2xl border border-[#E5E5EA]">
          <div className="w-16 h-16 mx-auto mb-4 bg-[#0088CC]/10 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-[#0088CC]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 22h6a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v10M10.4 12.6a2 2 0 1 1 3 3L8 21l-4 1 1-4Z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-[#000000] mb-2">
            Нет черновиков
          </h3>
          <p className="text-[#8E8E93] mb-6 max-w-md mx-auto">
            Создайте пост из раздела Тренды или Календарь и сохраните как черновик
          </p>
        </div>
      )}

      {/* Drafts list */}
      {!isLoading && drafts.length > 0 && (
        <div className="space-y-4">
          {drafts.map((draft) => (
            <div
              key={draft.id}
              className="bg-white border border-[#E5E5EA] rounded-2xl p-5 hover:border-[#0088CC]/30 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-4">
                {/* Media preview */}
                {draft.mediaUrl && (
                  <div className="flex-shrink-0">
                    <img
                      src={draft.mediaUrl}
                      alt=""
                      className="w-20 h-20 object-cover rounded-xl"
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
                    <span className="px-2 py-0.5 bg-[#F0F8FF] text-[#0088CC] text-[12px] rounded-full">
                      @{draft.channel.username}
                    </span>
                    <span className="text-[#E5E5EA]">•</span>
                    <span className="text-[13px] text-[#8E8E93]">
                      Создан{' '}
                      {formatDistanceToNow(new Date(draft.createdAt), {
                        addSuffix: true,
                        locale: ru,
                      })}
                    </span>
                  </div>

                  {/* Text */}
                  <p className="text-[15px] text-[#000000] line-clamp-3 whitespace-pre-wrap">
                    {draft.content}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[#F0F0F0]">
                <Button size="sm" onClick={() => handleEdit(draft)}>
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
                  Редактировать
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handlePublishNow(draft)}
                  isLoading={isSaving}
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
                      d="m22 2-7 20-4-9-9-4Z"
                    />
                  </svg>
                  Опубликовать
                </Button>

                <button
                  onClick={() => handleDelete(draft.id)}
                  className="ml-auto p-2 text-[#8E8E93] hover:text-[#EF5350] transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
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
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {isEditing && selectedDraft && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="p-6 border-b border-[#E5E5EA]">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-[#000000]">
                  Редактировать черновик
                </h2>
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-[#8E8E93] hover:text-[#000000] transition-colors"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Media preview */}
              {selectedDraft.mediaUrl && (
                <div>
                  <label className="block text-[15px] font-medium mb-2 text-[#000000]">
                    Изображение
                  </label>
                  <img
                    src={selectedDraft.mediaUrl}
                    alt=""
                    className="w-full max-h-[200px] object-contain rounded-xl bg-[#F5F5F5]"
                  />
                </div>
              )}

              {/* Content */}
              <div>
                <label className="block text-[15px] font-medium mb-2 text-[#000000]">
                  Текст поста
                </label>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-3 rounded-[10px] border border-[#E5E5EA] bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-[#0088CC]/20 focus:border-[#0088CC] resize-none"
                />
                <div className="text-right text-[13px] text-[#8E8E93] mt-1">
                  {editContent.length} символов
                </div>
              </div>

              {/* Channel */}
              <div>
                <label className="block text-[15px] font-medium mb-2 text-[#000000]">
                  Канал
                </label>
                <select
                  value={editChannelId}
                  onChange={(e) => setEditChannelId(e.target.value)}
                  className="w-full h-[44px] px-4 rounded-[10px] border border-[#E5E5EA] bg-white text-[15px]"
                >
                  {channels.map((channel) => (
                    <option key={channel.id} value={channel.id}>
                      @{channel.username} - {channel.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Schedule */}
              <div>
                <label className="block text-[15px] font-medium mb-2 text-[#000000]">
                  Запланировать публикацию
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={editScheduledDate}
                    onChange={(e) => setEditScheduledDate(e.target.value)}
                    className="h-[44px] px-4 rounded-[10px] border border-[#E5E5EA] bg-white text-[15px]"
                  />
                  <input
                    type="time"
                    value={editScheduledTime}
                    onChange={(e) => setEditScheduledTime(e.target.value)}
                    className="h-[44px] px-4 rounded-[10px] border border-[#E5E5EA] bg-white text-[15px]"
                  />
                </div>
                <p className="text-[13px] text-[#8E8E93] mt-2">
                  Оставьте пустым, чтобы сохранить как черновик
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  className="flex-1"
                >
                  Отмена
                </Button>
                <Button
                  onClick={() => handleSave(false)}
                  isLoading={isSaving}
                  variant="outline"
                  className="flex-1"
                >
                  Сохранить
                </Button>
                <Button
                  onClick={() => handleSave(true)}
                  isLoading={isSaving}
                  className="flex-1"
                  disabled={!editScheduledDate || !editScheduledTime}
                >
                  Запланировать
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
