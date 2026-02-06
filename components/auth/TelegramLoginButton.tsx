'use client'

import { useEffect, useRef } from 'react'

interface TelegramLoginButtonProps {
  botUsername: string
  buttonSize?: 'large' | 'medium' | 'small'
  cornerRadius?: number
  requestAccess?: boolean
  usePic?: boolean
  lang?: string
}

declare global {
  interface Window {
    Telegram?: any
  }
}

export function TelegramLoginButton({
  botUsername,
  buttonSize = 'large',
  cornerRadius = 10,
  requestAccess = true,
  usePic = true,
  lang = 'ru',
}: TelegramLoginButtonProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return

    // Check if script already loaded
    const existingScript = document.querySelector(
      'script[src*="telegram-widget"]'
    )

    if (!existingScript) {
      // Create and append Telegram Widget script
      const script = document.createElement('script')
      script.src = 'https://telegram.org/js/telegram-widget.js?22'
      script.async = true
      script.setAttribute('data-telegram-login', botUsername)
      script.setAttribute('data-size', buttonSize)
      script.setAttribute('data-radius', cornerRadius.toString())
      script.setAttribute('data-request-access', requestAccess ? 'write' : '')
      script.setAttribute('data-userpic', usePic ? 'true' : 'false')
      script.setAttribute('data-lang', lang)
      script.setAttribute(
        'data-auth-url',
        `${window.location.origin}/api/auth/telegram/callback`
      )

      ref.current.appendChild(script)

      console.log('📱 Telegram Login Widget loaded:', {
        botUsername,
        authUrl: `${window.location.origin}/api/auth/telegram/callback`,
      })
    }

    return () => {
      // Cleanup on unmount
      if (ref.current) {
        ref.current.innerHTML = ''
      }
    }
  }, [botUsername, buttonSize, cornerRadius, requestAccess, usePic, lang])

  return (
    <div ref={ref} className="telegram-login-button-wrapper" />
  )
}
