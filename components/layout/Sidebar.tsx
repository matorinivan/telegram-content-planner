'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/calendar', label: 'Календарь', icon: '📅' },
  { href: '/channels', label: 'Каналы', icon: '📢' },
  { href: '/analytics', label: 'Аналитика', icon: '📈' },
  { href: '/trends', label: 'Тренды', icon: '🔥' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 h-screen bg-[var(--secondary)] border-r border-[var(--border)] fixed left-0 top-0 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-[var(--border)]">
        <Link href="/" className="flex items-center gap-2">
          <div className="text-2xl">✈️</div>
          <div>
            <h1 className="font-bold text-lg">TG Planner</h1>
            <p className="text-xs text-[var(--muted)]">SMM Automation</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                    isActive
                      ? 'bg-[var(--primary)] text-white'
                      : 'hover:bg-[var(--border)] text-[var(--foreground)]'
                  )}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[var(--border)]">
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[var(--border)]">
          <div className="w-10 h-10 rounded-full bg-[var(--primary)] flex items-center justify-center text-white font-bold">
            U
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">User</p>
            <p className="text-xs text-[var(--muted)] truncate">@username</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
