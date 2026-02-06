'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Calendar, Megaphone, TrendingUp, Flame, Send, FilePen } from '@/components/icons'
import { ComponentType } from 'react'

interface MenuItem {
  href: string
  label: string
  icon: ComponentType<{ className?: string }>
}

const menuItems: MenuItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/calendar', label: 'Календарь', icon: Calendar },
  { href: '/drafts', label: 'Черновики', icon: FilePen },
  { href: '/channels', label: 'Каналы', icon: Megaphone },
  { href: '/analytics', label: 'Аналитика', icon: TrendingUp },
  { href: '/trends', label: 'Тренды', icon: Flame },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-[260px] h-screen bg-[#FAFAFA] border-r border-[#E5E5EA] fixed left-0 top-0 flex flex-col">
      {/* Logo Header - Telegram style */}
      <div className="p-[20px] border-b border-[#E5E5EA]">
        <Link href="/" className="flex items-center gap-[12px] group">
          <div className="w-[44px] h-[44px] rounded-full bg-[#0088CC] flex items-center justify-center group-hover:scale-105 transition-transform shadow-[0_2px_8px_rgba(0,136,204,0.3)]">
            <Send className="w-[22px] h-[22px] text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-[17px] text-[#000000]">
              TG Planner
            </h1>
            <p className="text-[13px] text-[#8E8E93]">SMM Automation</p>
          </div>
        </Link>
      </div>

      {/* Navigation - Telegram style */}
      <nav className="flex-1 p-[12px] overflow-y-auto">
        <ul className="space-y-[4px]">
          {menuItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-[12px] px-[16px] py-[12px] rounded-[10px] transition-all duration-200 text-[15px] font-medium relative active:scale-[0.98]',
                    isActive
                      ? 'bg-[#0088CC] text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                      : 'text-[#000000] hover:bg-[#F0F0F0]'
                  )}
                >
                  <Icon className="w-[20px] h-[20px]" />
                  <span>{item.label}</span>
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[24px] bg-white rounded-r-full" />
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User Profile - Telegram style */}
      <div className="p-[12px] border-t border-[#E5E5EA]">
        <div className="flex items-center gap-[12px] px-[12px] py-[10px] rounded-[10px] bg-white hover:bg-[#F0F0F0] transition-colors cursor-pointer active:scale-[0.98]">
          <div className="w-[40px] h-[40px] rounded-full bg-[#0088CC] flex items-center justify-center text-white font-semibold shadow-[0_2px_4px_rgba(0,0,0,0.1)]">
            U
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate text-[15px] text-[#000000]">User</p>
            <p className="text-[13px] text-[#8E8E93] truncate">@username</p>
          </div>
          <svg className="w-[16px] h-[16px] text-[#8E8E93]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 9l6 6 6-6"/>
          </svg>
        </div>
      </div>
    </aside>
  )
}
