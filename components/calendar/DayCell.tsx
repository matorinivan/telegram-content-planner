'use client'

import { useDroppable } from '@dnd-kit/core'
import { Post, InlineButton } from '@/types'
import { DraggablePostCard } from './DraggablePostCard'
import { TelegramPreview } from '@/components/editor/TelegramPreview'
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
  onEditPost?: (post: Post) => void
}

export function DayCell({ date, posts, view, onAddPost, onEditPost }: DayCellProps) {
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
          'flex-1 bg-white rounded-[12px] border border-[#E5E5EA] p-[20px] transition-all',
          isOver && 'ring-2 ring-[#0088CC] bg-[#F0F8FF]'
        )}
      >
        <div className="mb-[20px]">
          <div className="flex items-center justify-between mb-[16px]">
            <div>
              <h2 className="text-[22px] font-bold text-[#000000]">
                {format(date, 'd MMMM yyyy', { locale: ru })}
              </h2>
              <p className="text-[14px] text-[#8E8E93] mt-[2px]">
                {format(date, 'EEEE', { locale: ru })}
              </p>
            </div>
            <button
              onClick={handleAddPost}
              className="flex items-center gap-[8px] px-[16px] py-[10px] rounded-[10px] bg-[#0088CC] text-white hover:bg-[#0077B5] transition-all shadow-[0_1px_2px_rgba(0,0,0,0.08)] active:scale-[0.98]"
            >
              <PlusCircle className="w-[16px] h-[16px]" />
              <span className="text-[15px] font-medium">Создать пост</span>
            </button>
          </div>
        </div>

        {dayCellPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-[64px] text-center text-[#8E8E93]">
            <div className="w-[64px] h-[64px] rounded-full bg-[#F0F0F0] flex items-center justify-center mb-[16px]">
              <PlusCircle className="w-[32px] h-[32px] text-[#8E8E93]" />
            </div>
            <p className="font-medium text-[15px] text-[#000000]">Нет постов на этот день</p>
            <p className="text-[14px] mt-[4px]">
              {isOver ? 'Отпустите чтобы добавить' : 'Создайте первый пост или перетащите сюда'}
            </p>
          </div>
        ) : (
          <div className="max-w-[600px] mx-auto space-y-[16px] max-h-[calc(100vh-280px)] overflow-y-auto pr-[8px]">
            {dayCellPosts
              .sort((a, b) => {
                if (!a.scheduledAt || !b.scheduledAt) return 0
                return a.scheduledAt.getTime() - b.scheduledAt.getTime()
              })
              .map(post => (
                <div
                  key={post.id}
                  onClick={() => onEditPost?.(post)}
                  className="cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <TelegramPreview
                    content={post.content}
                    mediaUrl={post.mediaUrl}
                    buttons={post.buttons as InlineButton[][] | null}
                    channelName="Мой канал"
                    channelUsername="@my_channel"
                  />
                </div>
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
        'min-h-[120px] bg-white rounded-[12px] border border-[#E5E5EA] p-[12px] hover:shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all group',
        isCurrentDay && 'ring-2 ring-[#0088CC]',
        isOver && 'ring-2 ring-[#0088CC] bg-[#F0F8FF]'
      )}
    >
      <div className="flex items-center justify-between mb-[8px]">
        <div>
          <div className={cn(
            'text-[16px] font-semibold',
            isCurrentDay && 'text-[#0088CC]'
          )}>
            {format(date, 'd')}
          </div>
          {view === 'month' && (
            <div className="text-[12px] text-[#8E8E93]">
              {format(date, 'EEE', { locale: ru })}
            </div>
          )}
        </div>
        <button
          onClick={handleAddPost}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-[6px] hover:bg-[#F0F8FF] rounded-[8px]"
        >
          <PlusCircle className="w-[16px] h-[16px] text-[#0088CC]" />
        </button>
      </div>

      <div className="space-y-[6px] max-h-[200px] overflow-y-auto">
        {dayCellPosts
          .sort((a, b) => {
            if (!a.scheduledAt || !b.scheduledAt) return 0
            return a.scheduledAt.getTime() - b.scheduledAt.getTime()
          })
          .map(post => (
            <div
              key={post.id}
              onClick={() => onEditPost?.(post)}
              className="cursor-pointer"
            >
              <DraggablePostCard post={post} compact onClick={onEditPost} />
            </div>
          ))}
      </div>

      {dayCellPosts.length === 0 && (
        <div className="text-[12px] text-[#8E8E93] text-center py-[16px] opacity-0 group-hover:opacity-100 transition-opacity">
          {isOver ? 'Отпустите здесь' : 'Нет постов'}
        </div>
      )}
    </div>
  )
}
