'use client'

import { Button } from '@/components/ui'

export function Header() {
  return (
    <header className="h-16 bg-[var(--background)] border-b border-[var(--border)] fixed top-0 right-0 left-64 z-10 flex items-center justify-between px-6">
      {/* Left: Breadcrumb or title */}
      <div>
        <h2 className="text-xl font-semibold">Dashboard</h2>
        <p className="text-sm text-[var(--muted)]">Добро пожаловать</p>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm">
          <span className="mr-2">🤖</span>
          AI Помощник
        </Button>

        <Button variant="primary" size="sm">
          <span className="mr-2">➕</span>
          Создать пост
        </Button>

        <button className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors">
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
        </button>
      </div>
    </header>
  )
}
