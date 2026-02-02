'use client'

import { cn } from '@/lib/utils'

export type CalendarView = 'day' | 'week' | 'month'

interface ViewSwitcherProps {
  view: CalendarView
  onViewChange: (view: CalendarView) => void
}

export function ViewSwitcher({ view, onViewChange }: ViewSwitcherProps) {
  const views: { value: CalendarView; label: string; days: string }[] = [
    { value: 'day', label: 'День', days: '1' },
    { value: 'week', label: 'Неделя', days: '7' },
    { value: 'month', label: 'Месяц', days: '30' },
  ]

  return (
    <div className="inline-flex items-center rounded-lg bg-muted p-1">
      {views.map((v) => (
        <button
          key={v.value}
          onClick={() => onViewChange(v.value)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
            view === v.value
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <span>{v.label}</span>
          <span className={cn(
            'text-xs px-1.5 py-0.5 rounded',
            view === v.value
              ? 'bg-primary/10 text-primary'
              : 'bg-transparent text-muted-foreground'
          )}>
            {v.days}д
          </span>
        </button>
      ))}
    </div>
  )
}
