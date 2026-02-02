'use client'

import { Post } from '@/types'
import { DayCell } from './DayCell'
import { CalendarView } from './ViewSwitcher'
import { addDays, startOfDay } from 'date-fns'
import { ChevronLeft, ChevronRight } from '@/components/icons'
import { DndContext, DragEndEvent } from '@dnd-kit/core'

interface CalendarGridProps {
  view: CalendarView
  currentDate: Date
  posts: Post[]
  onDateChange: (date: Date) => void
  onAddPost?: (date: Date) => void
  onDragEnd?: (event: DragEndEvent) => void
}

export function CalendarGrid({
  view,
  currentDate,
  posts,
  onDateChange,
  onAddPost,
  onDragEnd,
}: CalendarGridProps) {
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
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevious}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <button
              onClick={handleToday}
              className="px-4 py-2 text-sm font-medium rounded-lg hover:bg-accent transition-colors"
            >
              Сегодня
            </button>
          </div>

          <DayCell
            date={days[0]}
            posts={posts}
            view={view}
            onAddPost={onAddPost}
          />
        </div>
      </DndContext>
    )
  }

  return (
    <DndContext onDragEnd={onDragEnd}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevious}
              className="p-2 hover:bg-accent rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="p-2 hover:bg-accent rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <button
            onClick={handleToday}
            className="px-4 py-2 text-sm font-medium rounded-lg hover:bg-accent transition-colors"
          >
            Сегодня
          </button>
        </div>

        <div
          className={`grid gap-4 ${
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
            />
          ))}
        </div>
      </div>
    </DndContext>
  )
}
