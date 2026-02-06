'use client'

import { Button } from '@/components/ui'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'

const Sparkles = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364-.707-.707M6.343 6.343l-.707-.707m12.728 0-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
  </svg>
)

const PlusCircle = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <path d="M12 8v8m-4-4h8"/>
  </svg>
)

const Bell = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
)

const Settings = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
)

export function Header() {
  const { data: session } = useSession()
  const [showUserMenu, setShowUserMenu] = useState(false)

  const userName = session?.user?.name || session?.user?.email || 'User'
  const userInitial = userName.charAt(0).toUpperCase()
  const userImage = session?.user?.image

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' })
  }

  return (
    <header className="h-[64px] bg-white border-b border-[#E5E5EA] fixed top-0 right-0 left-[260px] z-10 shadow-[0_1px_0_0_rgba(0,0,0,0.04)]">
      <div className="flex items-center justify-between h-full px-[24px]">
        {/* Left: Title - Telegram style */}
        <div className="flex items-center gap-[16px]">
          <div>
            <h2 className="text-[20px] font-semibold text-[#000000]">
              Dashboard
            </h2>
            <p className="text-[13px] text-[#8E8E93]">Добро пожаловать, {userName}</p>
          </div>
        </div>

        {/* Right: Actions - Telegram style */}
        <div className="flex items-center gap-[8px]">
          {/* AI Assistant Button */}
          <Button
            variant="outline"
            size="sm"
            className="gap-[6px]"
          >
            <Sparkles />
            <span className="hidden sm:inline">AI Помощник</span>
          </Button>

          {/* Create Post Button - Primary CTA */}
          <Button
            variant="default"
            size="sm"
            className="gap-[6px]"
          >
            <PlusCircle />
            <span className="hidden sm:inline">Создать пост</span>
          </Button>

          {/* Divider */}
          <div className="h-[32px] w-[1px] bg-[#E5E5EA] mx-[4px]" />

          {/* Notifications - Telegram style */}
          <button className="relative p-[8px] hover:bg-[#F0F0F0] rounded-full transition-colors active:scale-[0.95]">
            <Bell />
            <span className="absolute top-[6px] right-[6px] h-[8px] w-[8px] bg-[#EF5350] rounded-full border-2 border-white" />
          </button>

          {/* Settings - Telegram style */}
          <button className="p-[8px] hover:bg-[#F0F0F0] rounded-full transition-all duration-200 active:scale-[0.95]">
            <Settings />
          </button>

          {/* User Avatar - Telegram style */}
          <div className="ml-[8px] flex items-center gap-[12px] relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-[36px] h-[36px] rounded-full bg-[#0088CC] flex items-center justify-center text-white font-semibold text-[15px] shadow-[0_2px_4px_rgba(0,0,0,0.1)] hover:shadow-[0_2px_8px_rgba(0,136,204,0.3)] hover:scale-105 transition-all duration-200 cursor-pointer overflow-hidden"
            >
              {userImage ? (
                <img src={userImage} alt={userName} className="w-full h-full object-cover" />
              ) : (
                userInitial
              )}
            </button>

            {/* User Dropdown Menu */}
            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="absolute right-0 top-[48px] w-[220px] bg-white rounded-xl shadow-lg border border-[#E5E5EA] py-2 z-20">
                  <div className="px-4 py-3 border-b border-[#E5E5EA]">
                    <p className="text-[15px] font-semibold text-[#000000] truncate">
                      {userName}
                    </p>
                    {session?.user?.email && (
                      <p className="text-[13px] text-[#8E8E93] truncate">
                        {session.user.email}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-[15px] text-[#EF5350] hover:bg-[#F0F0F0] transition-colors flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                      <polyline points="16 17 21 12 16 7"/>
                      <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    Выйти
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
