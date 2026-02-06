'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface Channel {
  id: string
  telegramId: string
  username: string
  title: string
  description?: string | null
  photoUrl?: string | null
  createdAt: string
}

export default function ChannelsPage() {
  const [channels, setChannels] = useState<Channel[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    telegramId: '',
    username: '',
    title: '',
    description: '',
  })

  useEffect(() => {
    fetchChannels()
  }, [])

  const fetchChannels = async () => {
    try {
      const response = await fetch('/api/channels')
      const data = await response.json()
      if (data.success) {
        setChannels(data.data)
      }
    } catch (err) {
      console.error('Error fetching channels:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/channels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telegramId: formData.telegramId,
          username: formData.username.replace('@', ''),
          title: formData.title,
          description: formData.description || null,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setChannels([data.data, ...channels])
        setShowAddModal(false)
        setFormData({
          telegramId: '',
          username: '',
          title: '',
          description: '',
        })
      } else {
        setError(data.error || 'Ошибка создания канала')
      }
    } catch (err) {
      setError('Ошибка сети')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (channelId: string) => {
    if (!confirm('Удалить канал? Все посты для этого канала также будут удалены.')) {
      return
    }

    try {
      const response = await fetch(`/api/channels/${channelId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setChannels(channels.filter(c => c.id !== channelId))
      }
    } catch (err) {
      console.error('Error deleting channel:', err)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-[#000000]">Каналы</h1>
          <p className="text-[#8E8E93] mt-1">Управление Telegram каналами</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Добавить канал
        </Button>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-[#0088CC] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Empty state */}
      {!isLoading && channels.length === 0 && (
        <div className="text-center py-16 bg-[#FAFAFA] rounded-2xl border border-[#E5E5EA]">
          <div className="w-16 h-16 mx-auto mb-4 bg-[#0088CC]/10 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-[#0088CC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-[#000000] mb-2">Нет каналов</h3>
          <p className="text-[#8E8E93] mb-6 max-w-md mx-auto">
            Добавьте свой первый Telegram канал, чтобы начать планировать и публиковать контент
          </p>
          <Button onClick={() => setShowAddModal(true)}>
            Добавить канал
          </Button>
        </div>
      )}

      {/* Channels list */}
      {!isLoading && channels.length > 0 && (
        <div className="grid gap-4">
          {channels.map((channel) => (
            <div
              key={channel.id}
              className="bg-white border border-[#E5E5EA] rounded-2xl p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  {channel.photoUrl ? (
                    <img
                      src={channel.photoUrl}
                      alt={channel.title}
                      className="w-14 h-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#0088CC] to-[#00AAFF] flex items-center justify-center">
                      <span className="text-white text-xl font-semibold">
                        {channel.title.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-medium text-[#000000]">{channel.title}</h3>
                    <p className="text-[#0088CC]">@{channel.username}</p>
                    {channel.description && (
                      <p className="text-[#8E8E93] text-sm mt-1">{channel.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(channel.id)}
                    className="text-[#8E8E93] hover:text-[#EF5350]"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </Button>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-[#E5E5EA] flex items-center gap-6 text-sm text-[#8E8E93]">
                <span>ID: {channel.telegramId}</span>
                <span>Добавлен: {new Date(channel.createdAt).toLocaleDateString('ru-RU')}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Channel Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#E5E5EA]">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-[#000000]">Добавить канал</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-[#8E8E93] hover:text-[#000000] transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {error && (
                <div className="p-4 bg-[#EF5350]/10 border border-[#EF5350]/20 rounded-xl text-[#EF5350] text-sm">
                  {error}
                </div>
              )}

              <Input
                label="Название канала"
                placeholder="Мой Telegram канал"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />

              <Input
                label="Username канала"
                placeholder="@mychannel"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />

              <Input
                label="Telegram ID канала"
                placeholder="-1001234567890"
                value={formData.telegramId}
                onChange={(e) => setFormData({ ...formData, telegramId: e.target.value })}
                required
              />

              <Input
                label="Описание (необязательно)"
                placeholder="Краткое описание канала"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />

              {/* Instructions */}
              <div className="bg-[#F0F8FF] border border-[#0088CC]/20 rounded-xl p-4 text-sm">
                <h4 className="font-medium text-[#0088CC] mb-2">Как подключить канал:</h4>
                <ol className="list-decimal list-inside space-y-2 text-[#666666]">
                  <li>
                    <strong>Добавьте бота</strong>{' '}
                    <a href="https://t.me/planner_laba_bot" target="_blank" className="text-[#0088CC] hover:underline">
                      @planner_laba_bot
                    </a>{' '}
                    в ваш канал как администратора с правами публикации
                  </li>
                  <li>
                    <strong>Telegram ID:</strong> Перешлите любой пост из канала боту{' '}
                    <a href="https://t.me/userinfobot" target="_blank" className="text-[#0088CC] hover:underline">
                      @userinfobot
                    </a>{' '}
                    — он покажет ID (начинается с -100)
                  </li>
                </ol>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1"
                >
                  Отмена
                </Button>
                <Button type="submit" isLoading={isSubmitting} className="flex-1">
                  Добавить
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
