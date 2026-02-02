'use client'

import { useState, useEffect } from 'react'
import { Button, Input } from '@/components/ui'
import { Post, PostStatus } from '@/types'
import { format } from 'date-fns'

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
  const [status, setStatus] = useState<PostStatus>('DRAFT')

  useEffect(() => {
    if (editPost) {
      setContent(editPost.content)
      setMediaUrl(editPost.mediaUrl || '')
      if (editPost.scheduledAt) {
        setScheduledDate(format(editPost.scheduledAt, 'yyyy-MM-dd'))
        setScheduledTime(format(editPost.scheduledAt, 'HH:mm'))
      }
      setStatus(editPost.status)
    } else if (initialDate) {
      setScheduledDate(format(initialDate, 'yyyy-MM-dd'))
      setScheduledTime('10:00')
    }
  }, [editPost, initialDate, isOpen])

  const handleSave = () => {
    const scheduledAt = scheduledDate && scheduledTime
      ? new Date(`${scheduledDate}T${scheduledTime}`)
      : null

    const post: Partial<Post> = {
      content,
      mediaUrl: mediaUrl || null,
      scheduledAt,
      status,
      ...(editPost ? { id: editPost.id } : {}),
    }

    onSave(post)
    handleClose()
  }

  const handleClose = () => {
    setContent('')
    setMediaUrl('')
    setScheduledDate('')
    setScheduledTime('')
    setStatus('DRAFT')
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-slide-in">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="relative w-full max-w-2xl mx-4 bg-card rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-semibold">
            {editPost ? 'Редактировать пост' : 'Новый пост'}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-muted rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Content */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Текст поста
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Напишите текст вашего поста..."
              className="w-full min-h-[150px] px-4 py-3 rounded-lg border border-input bg-background focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
            />
          </div>

          {/* Media URL */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Изображение (URL)
            </label>
            <Input
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
            {mediaUrl && (
              <div className="mt-3 rounded-lg overflow-hidden border border-border">
                <img
                  src={mediaUrl}
                  alt="Preview"
                  className="w-full h-48 object-cover"
                />
              </div>
            )}
          </div>

          {/* Schedule */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Дата публикации
              </label>
              <Input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Время
              </label>
              <Input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Статус
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setStatus('DRAFT')}
                className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                  status === 'DRAFT'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border hover:bg-muted'
                }`}
              >
                Черновик
              </button>
              <button
                onClick={() => setStatus('SCHEDULED')}
                className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                  status === 'SCHEDULED'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border hover:bg-muted'
                }`}
              >
                Запланировать
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-border bg-muted/50">
          <Button variant="ghost" onClick={handleClose}>
            Отмена
          </Button>
          <Button onClick={handleSave} disabled={!content.trim()}>
            {editPost ? 'Сохранить' : 'Создать'}
          </Button>
        </div>
      </div>
    </div>
  )
}
