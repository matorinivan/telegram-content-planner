'use client'

import { useState } from 'react'
import { Post } from '@/types'
import { DayCell } from './DayCell'
import { CalendarView } from './ViewSwitcher'
import { FeedPreviewModal } from './FeedPreviewModal'
import { addDays, startOfDay } from 'date-fns'
import { ChevronLeft, ChevronRight } from '@/components/icons'
import { DndContext, DragEndEvent } from '@dnd-kit/core'

interface CalendarGridProps {
  view: CalendarView
  currentDate: Date
  posts: Post[]
  onDateChange: (date: Date) => void
  onAddPost?: (date: Date) => void
  onEditPost?: (post: Post) => void
  onDragEnd?: (event: DragEndEvent) => void
}

export function CalendarGrid({
  view,
  currentDate,
  posts,
  onDateChange,
  onAddPost,
  onEditPost,
  onDragEnd,
}: CalendarGridProps) {
  const [showFeedPreview, setShowFeedPreview] = useState(false)

  const getDaysToShow = () => {
    switch (view) {
      case 'day':
        return 1
      case 'week':
        return 7
      case 'month':
        return 30
      default:
        return 7
    }
  }

  const daysCount = getDaysToShow()
  const startDate = startOfDay(currentDate)
  const days = Array.from({ length: daysCount }, (_, i) =>
    addDays(startDate, i)
  )

  const handlePrevious = () => {
    onDateChange(addDays(currentDate, -daysCount))
  }

  const handleNext = () => {
    onDateChange(addDays(currentDate, daysCount))
  }

  const handleToday = () => {
    onDateChange(new Date())
  }

  if (view === 'day') {
    return (
      <DndContext onDragEnd={onDragEnd}>
        <div className="space-y-[16px]">
          {/* Navigation - Telegram Style */}
          <div className="flex items-center justify-between px-[4px]">
            <div className="flex items-center gap-[4px]">
              <button
                onClick={handlePrevious}
                className="p-[8px] hover:bg-[#F0F0F0] rounded-[10px] transition-colors"
              >
                <ChevronLeft className="w-[20px] h-[20px] text-[#0088CC]" />
              </button>
              <button
                onClick={handleNext}
                className="p-[8px] hover:bg-[#F0F0F0] rounded-[10px] transition-colors"
              >
                <ChevronRight className="w-[20px] h-[20px] text-[#0088CC]" />
              </button>
            </div>
            <div className="flex items-center gap-[8px]">
              <button
                onClick={() => setShowFeedPreview(true)}
                className="flex items-center gap-[8px] px-[16px] py-[8px] rounded-[10px] bg-white text-[#0088CC] border border-[#0088CC]/20 hover:bg-[#F0F8FF] transition-colors active:scale-[0.98]"
              >
                <svg className="w-[16px] h-[16px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                  <line x1="9" y1="9" x2="15" y2="9"/>
                  <line x1="9" y1="15" x2="15" y2="15"/>
                </svg>
                <span className="text-[15px] font-medium">Предпросмотр ленты</span>
              </button>
              <button
                onClick={handleToday}
                className="px-[16px] py-[8px] text-[15px] font-medium rounded-[10px] text-[#0088CC] hover:bg-[#F0F8FF] transition-colors"
              >
                Сегодня
              </button>
            </div>
          </div>

          <DayCell
            date={days[0]}
            posts={posts}
            view={view}
            onAddPost={onAddPost}
            onEditPost={onEditPost}
          />
        </div>

        <FeedPreviewModal
          isOpen={showFeedPreview}
          onClose={() => setShowFeedPreview(false)}
          posts={posts}
          channelName="Мой канал"
          channelUsername="@my_channel"
        />
      </DndContext>
    )
  }

  return (
    <DndContext onDragEnd={onDragEnd}>
      <div className="space-y-[16px]">
        {/* Navigation - Telegram Style */}
        <div className="flex items-center justify-between px-[4px]">
          <div className="flex items-center gap-[4px]">
            <button
              onClick={handlePrevious}
              className="p-[8px] hover:bg-[#F0F0F0] rounded-[10px] transition-colors"
            >
              <ChevronLeft className="w-[20px] h-[20px] text-[#0088CC]" />
            </button>
            <button
              onClick={handleNext}
              className="p-[8px] hover:bg-[#F0F0F0] rounded-[10px] transition-colors"
            >
              <ChevronRight className="w-[20px] h-[20px] text-[#0088CC]" />
            </button>
          </div>
          <div className="flex items-center gap-[8px]">
            <button
              onClick={() => setShowFeedPreview(true)}
              className="flex items-center gap-[8px] px-[16px] py-[8px] rounded-[10px] bg-white text-[#0088CC] border border-[#0088CC]/20 hover:bg-[#F0F8FF] transition-colors active:scale-[0.98]"
            >
              <svg className="w-[16px] h-[16px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <line x1="9" y1="9" x2="15" y2="9"/>
                <line x1="9" y1="15" x2="15" y2="15"/>
              </svg>
              <span className="text-[15px] font-medium">Предпросмотр ленты</span>
            </button>
            <button
              onClick={handleToday}
              className="px-[16px] py-[8px] text-[15px] font-medium rounded-[10px] text-[#0088CC] hover:bg-[#F0F8FF] transition-colors"
            >
              Сегодня
            </button>
          </div>
        </div>

        {/* Posts List - Telegram Style (like chats list) */}
        <div
          className={`grid gap-[12px] ${
            view === 'week'
              ? 'grid-cols-7'
              : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6'
          }`}
        >
          {days.map((day) => (
            <DayCell
              key={day.toISOString()}
              date={day}
              posts={posts}
              view={view}
              onAddPost={onAddPost}
              onEditPost={onEditPost}
            />
          ))}
        </div>
      </div>

      <FeedPreviewModal
        isOpen={showFeedPreview}
        onClose={() => setShowFeedPreview(false)}
        posts={posts}
        channelName="Мой канал"
        channelUsername="@my_channel"
      />
    </DndContext>
  )
}
