'use client'

import { useState } from 'react'
import { CalendarGrid } from '@/components/calendar/CalendarGrid'
import { ViewSwitcher, CalendarView } from '@/components/calendar/ViewSwitcher'
import { CreatePostModal } from '@/components/calendar/CreatePostModal'
import { ChannelFilter } from '@/components/calendar/ChannelFilter'
import { mockPosts, mockChannels } from '@/lib/mock-data'
import { Post } from '@/types'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { DragEndEvent } from '@dnd-kit/core'

export default function CalendarPage() {
  const [view, setView] = useState<CalendarView>('week')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalInitialDate, setModalInitialDate] = useState<Date | undefined>(undefined)
  const [posts, setPosts] = useState<Post[]>(mockPosts)

  const filteredPosts = selectedChannelId
    ? posts.filter(post => post.channelId === selectedChannelId)
    : posts

  const handleAddPost = (date: Date) => {
    setModalInitialDate(date)
    setIsModalOpen(true)
  }

  const handleSavePost = (newPost: Partial<Post>) => {
    const post: Post = {
      id: `post-${Date.now()}`,
      content: newPost.content || '',
      mediaUrl: newPost.mediaUrl || null,
      mediaType: newPost.mediaUrl ? 'PHOTO' : null,
      buttons: null,
      scheduledAt: newPost.scheduledAt || null,
      publishedAt: null,
      status: newPost.status || 'DRAFT',
      telegramMsgId: null,
      channelId: selectedChannelId || mockChannels[0].id,
      userId: 'user1',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    setPosts([...posts, post])
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) return

    const draggedPost = active.data.current?.post as Post
    const targetDate = over.data.current?.date as Date

    if (!draggedPost || !targetDate) return

    // Update the post's scheduled date
    setPosts(posts.map(post => {
      if (post.id === draggedPost.id) {
        // Keep the time from the original scheduledAt, or set default to 10:00
        const originalTime = post.scheduledAt
        const newScheduledAt = new Date(targetDate)

        if (originalTime) {
          newScheduledAt.setHours(originalTime.getHours())
          newScheduledAt.setMinutes(originalTime.getMinutes())
        } else {
          newScheduledAt.setHours(10, 0)
        }

        return {
          ...post,
          scheduledAt: newScheduledAt,
          updatedAt: new Date(),
        }
      }
      return post
    }))
  }

  const getDateRangeText = () => {
    switch (view) {
      case 'day':
        return format(currentDate, 'd MMMM yyyy', { locale: ru })
      case 'week':
        return `${format(currentDate, 'd MMM', { locale: ru })} - ${format(
          new Date(currentDate.getTime() + 6 * 24 * 60 * 60 * 1000),
          'd MMM yyyy',
          { locale: ru }
        )}`
      case 'month':
        return `${format(currentDate, 'd MMM', { locale: ru })} - ${format(
          new Date(currentDate.getTime() + 29 * 24 * 60 * 60 * 1000),
          'd MMM yyyy',
          { locale: ru }
        )}`
    }
  }

  const getFilteredStats = () => {
    const scheduled = filteredPosts.filter(p => p.status === 'SCHEDULED').length
    const draft = filteredPosts.filter(p => p.status === 'DRAFT').length
    const published = filteredPosts.filter(p => p.status === 'PUBLISHED').length
    return { scheduled, draft, published, total: filteredPosts.length }
  }

  const stats = getFilteredStats()

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Календарь
          </h1>
          <p className="text-muted-foreground">
            {getDateRangeText()}
          </p>
        </div>
        <ViewSwitcher view={view} onViewChange={setView} />
      </div>

      {/* Channel Filter */}
      <ChannelFilter
        channels={mockChannels}
        selectedChannelId={selectedChannelId}
        onSelectChannel={setSelectedChannelId}
      />

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
          <div className="text-sm text-primary font-medium mb-1">Запланировано</div>
          <div className="text-2xl font-bold text-primary">{stats.scheduled}</div>
        </div>
        <div className="p-4 rounded-xl bg-muted border border-border">
          <div className="text-sm text-muted-foreground font-medium mb-1">Черновиков</div>
          <div className="text-2xl font-bold">{stats.draft}</div>
        </div>
        <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/10">
          <div className="text-sm text-green-600 font-medium mb-1">Опубликовано</div>
          <div className="text-2xl font-bold text-green-600">{stats.published}</div>
        </div>
        <div className="p-4 rounded-xl bg-muted border border-border">
          <div className="text-sm text-muted-foreground font-medium mb-1">Всего постов</div>
          <div className="text-2xl font-bold">{stats.total}</div>
        </div>
      </div>

      {/* Calendar */}
      <CalendarGrid
        view={view}
        currentDate={currentDate}
        posts={filteredPosts}
        onDateChange={setCurrentDate}
        onAddPost={handleAddPost}
        onDragEnd={handleDragEnd}
      />

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSavePost}
        initialDate={modalInitialDate}
      />
    </div>
  )
}
