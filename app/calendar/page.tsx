'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarGrid } from '@/components/calendar/CalendarGrid'
import { ViewSwitcher, CalendarView } from '@/components/calendar/ViewSwitcher'
import { CreatePostModal } from '@/components/calendar/CreatePostModal'
import { ChannelFilter } from '@/components/calendar/ChannelFilter'
import { Post, Channel } from '@/types'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { DragEndEvent } from '@dnd-kit/core'

export default function CalendarPage() {
  const router = useRouter()
  const [view, setView] = useState<CalendarView>('week')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalInitialDate, setModalInitialDate] = useState<Date | undefined>(undefined)
  const [editPost, setEditPost] = useState<Post | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [channels, setChannels] = useState<Channel[]>([])
  const [loading, setLoading] = useState(true)

  // Load posts and channels from API
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)

        // Load channels (userId from session via middleware)
        const channelsRes = await fetch('/api/channels')
        const channelsData = await channelsRes.json()

        // Handle auth errors
        if (!channelsRes.ok) {
          if (channelsRes.status === 401) {
            router.push('/?error=unauthorized')
            return
          }
          throw new Error('Failed to fetch channels')
        }

        if (channelsData.success) {
          // Convert string telegramId back to BigInt
          const channelsWithBigInt = channelsData.data.map((ch: any) => ({
            ...ch,
            telegramId: BigInt(ch.telegramId),
          }))
          setChannels(channelsWithBigInt)
        }

        // Load posts (userId from session via middleware)
        const postsRes = await fetch('/api/posts')

        // Handle auth errors
        if (!postsRes.ok) {
          if (postsRes.status === 401) {
            router.push('/?error=unauthorized')
            return
          }
          throw new Error('Failed to fetch posts')
        }
        const postsData = await postsRes.json()
        if (postsData.success) {
          // Convert ISO dates to Date objects
          const postsWithDates = postsData.data.map((post: any) => ({
            ...post,
            telegramMsgId: post.telegramMsgId ? BigInt(post.telegramMsgId) : null,
            scheduledAt: post.scheduledAt ? new Date(post.scheduledAt) : null,
            publishedAt: post.publishedAt ? new Date(post.publishedAt) : null,
            createdAt: new Date(post.createdAt),
            updatedAt: new Date(post.updatedAt),
          }))
          setPosts(postsWithDates)
        }
      } catch (error) {
        console.error('Failed to load data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const filteredPosts = selectedChannelId
    ? posts.filter(post => post.channelId === selectedChannelId)
    : posts

  const handleAddPost = (date: Date) => {
    setEditPost(null)
    setModalInitialDate(date)
    setIsModalOpen(true)
  }

  const handleEditPost = (post: Post) => {
    setEditPost(post)
    setModalInitialDate(undefined)
    setIsModalOpen(true)
  }

  const handleSavePost = async (newPost: Partial<Post>) => {
    try {
      const isEditing = !!newPost.id
      const url = isEditing ? `/api/posts/${newPost.id}` : '/api/posts'
      const method = isEditing ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newPost.content,
          mediaUrl: newPost.mediaUrl,
          mediaType: newPost.mediaUrl ? 'PHOTO' : null,
          buttons: newPost.buttons || null,
          scheduledAt: newPost.scheduledAt?.toISOString(),
          status: newPost.status || 'DRAFT',
          ...(!isEditing && {
            channelId: selectedChannelId || channels[0]?.id,
          }),
        }),
      })

      const data = await res.json()

      // Handle auth errors
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/?error=unauthorized')
          return
        }
        throw new Error(data.error || 'Failed to save post')
      }

      if (data.success) {
        const postWithDates = {
          ...data.data,
          telegramMsgId: data.data.telegramMsgId ? BigInt(data.data.telegramMsgId) : null,
          scheduledAt: data.data.scheduledAt ? new Date(data.data.scheduledAt) : null,
          publishedAt: data.data.publishedAt ? new Date(data.data.publishedAt) : null,
          createdAt: new Date(data.data.createdAt),
          updatedAt: new Date(data.data.updatedAt),
        }

        if (isEditing) {
          // Update existing post
          setPosts(posts.map(p => p.id === newPost.id ? postWithDates : p))
        } else {
          // Add new post
          setPosts([...posts, postWithDates])
        }
      } else {
        alert(`Ошибка ${isEditing ? 'обновления' : 'создания'} поста: ${data.error}`)
      }
    } catch (error) {
      console.error('Failed to save post:', error)
      alert('Не удалось сохранить пост')
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) return

    const draggedPost = active.data.current?.post as Post
    const targetDate = over.data.current?.date as Date

    if (!draggedPost || !targetDate) return

    // Calculate new scheduled date
    const originalTime = draggedPost.scheduledAt
    const newScheduledAt = new Date(targetDate)

    if (originalTime) {
      newScheduledAt.setHours(originalTime.getHours())
      newScheduledAt.setMinutes(originalTime.getMinutes())
    } else {
      newScheduledAt.setHours(10, 0)
    }

    // Update in database
    try {
      const res = await fetch(`/api/posts/${draggedPost.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheduledAt: newScheduledAt.toISOString(),
        }),
      })

      const data = await res.json()
      if (data.success) {
        // Update local state
        setPosts(posts.map(post =>
          post.id === draggedPost.id
            ? { ...post, scheduledAt: newScheduledAt, updatedAt: new Date() }
            : post
        ))
      } else {
        alert(`Ошибка обновления поста: ${data.error}`)
      }
    } catch (error) {
      console.error('Failed to update post:', error)
      alert('Не удалось обновить пост')
    }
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
        channels={channels}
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
        onEditPost={handleEditPost}
        onDragEnd={handleDragEnd}
      />

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditPost(null)
        }}
        onSave={handleSavePost}
        initialDate={modalInitialDate}
        editPost={editPost}
      />
    </div>
  )
}
