'use client'

import { useDroppable } from '@dnd-kit/core'
import { Post } from '@/types'
import { DraggablePostCard } from './DraggablePostCard'
import { cn } from '@/lib/utils'
import { format, isToday, isSameDay } from 'date-fns'
import { ru } from 'date-fns/locale'
import { PlusCircle } from '@/components/icons'
import { CalendarView } from './ViewSwitcher'

interface DayCellProps {
  date: Date
  posts: Post[]
  view: CalendarView
  onAddPost?: (date: Date) => void
}

export function DayCell({ date, posts, view, onAddPost }: DayCellProps) {
  const dateString = format(date, 'yyyy-MM-dd')
  const { setNodeRef, isOver } = useDroppable({
    id: `day-${dateString}`,
    data: {
      date,
    },
  })

  const isCurrentDay = isToday(date)
  const dayCellPosts = posts.filter(post =>
    post.scheduledAt && isSameDay(post.scheduledAt, date)
  )

  const handleAddPost = (e: React.MouseEvent) => {
    e.stopPropagation()
    onAddPost?.(date)
  }

  if (view === 'day') {
    return (
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 bg-card rounded-lg border p-6 transition-colors',
          isOver && 'ring-2 ring-primary bg-primary/5'
        )}
      >
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold">
                {format(date, 'd MMMM yyyy', { locale: ru })}
              </h2>
              <p className="text-sm text-muted-foreground">
                {format(date, 'EEEE', { locale: ru })}
              </p>
            </div>
            <button
              onClick={handleAddPost}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Создать пост</span>
            </button>
          </div>
        </div>

        {dayCellPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <PlusCircle className="w-8 h-8" />
            </div>
            <p className="font-medium">Нет постов на этот день</p>
            <p className="text-sm mt-1">
              {isOver ? 'Отпустите чтобы добавить' : 'Создайте первый пост или перетащите сюда'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {dayCellPosts
              .sort((a, b) => {
                if (!a.scheduledAt || !b.scheduledAt) return 0
                return a.scheduledAt.getTime() - b.scheduledAt.getTime()
              })
              .map(post => (
                <DraggablePostCard key={post.id} post={post} />
              ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'min-h-[120px] bg-card rounded-lg border p-3 hover:shadow-md transition-all group',
        isCurrentDay && 'ring-2 ring-primary',
        isOver && 'ring-2 ring-primary bg-primary/5'
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className={cn(
            'text-sm font-semibold',
            isCurrentDay && 'text-primary'
          )}>
            {format(date, 'd')}
          </div>
          {view === 'month' && (
            <div className="text-xs text-muted-foreground">
              {format(date, 'EEE', { locale: ru })}
            </div>
          )}
        </div>
        <button
          onClick={handleAddPost}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-primary/10 rounded"
        >
          <PlusCircle className="w-4 h-4 text-primary" />
        </button>
      </div>

      <div className="space-y-2">
        {dayCellPosts
          .sort((a, b) => {
            if (!a.scheduledAt || !b.scheduledAt) return 0
            return a.scheduledAt.getTime() - b.scheduledAt.getTime()
          })
          .map(post => (
            <DraggablePostCard key={post.id} post={post} compact />
          ))}
      </div>

      {dayCellPosts.length === 0 && (
        <div className="text-xs text-muted-foreground text-center py-4 opacity-0 group-hover:opacity-100 transition-opacity">
          {isOver ? 'Отпустите здесь' : 'Нет постов'}
        </div>
      )}
    </div>
  )
}
