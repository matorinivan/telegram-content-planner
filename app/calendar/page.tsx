'use client'

import { useState } from 'react'
import { CalendarGrid } from '@/components/calendar/CalendarGrid'
import { ViewSwitcher, CalendarView } from '@/components/calendar/ViewSwitcher'
import { mockPosts } from '@/lib/mock-data'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

export default function CalendarPage() {
  const [view, setView] = useState<CalendarView>('week')
  const [currentDate, setCurrentDate] = useState(new Date())

  const handleAddPost = (date: Date) => {
    // TODO: Открыть модал создания поста
    console.log('Add post for date:', date)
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

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Календарь
          </h1>
          <p className="text-muted-foreground">
            {getDateRangeText()}
          </p>
        </div>
        <ViewSwitcher view={view} onViewChange={setView} />
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="text-sm text-blue-600 font-medium mb-1">Запланировано</div>
          <div className="text-2xl font-bold text-blue-600">
            {mockPosts.filter(p => p.status === 'SCHEDULED').length}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-gray-500/10 border border-gray-500/20">
          <div className="text-sm text-gray-600 font-medium mb-1">Черновиков</div>
          <div className="text-2xl font-bold text-gray-600">
            {mockPosts.filter(p => p.status === 'DRAFT').length}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
          <div className="text-sm text-green-600 font-medium mb-1">Опубликовано</div>
          <div className="text-2xl font-bold text-green-600">
            {mockPosts.filter(p => p.status === 'PUBLISHED').length}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
          <div className="text-sm text-orange-600 font-medium mb-1">Всего постов</div>
          <div className="text-2xl font-bold text-orange-600">
            {mockPosts.length}
          </div>
        </div>
      </div>

      {/* Calendar */}
      <CalendarGrid
        view={view}
        currentDate={currentDate}
        posts={mockPosts}
        onDateChange={setCurrentDate}
        onAddPost={handleAddPost}
      />
    </div>
  )
}
