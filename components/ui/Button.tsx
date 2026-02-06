'use client'

import { cn } from '@/lib/utils'
import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  isLoading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', isLoading, children, disabled, ...props }, ref) => {
    // Telegram-style button base: rounded corners, flat design, smooth transitions
    const baseStyles = 'inline-flex items-center justify-center whitespace-nowrap rounded-[10px] font-medium transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0088CC] focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-40 active:scale-[0.98]'

    const variants = {
      // Primary: Telegram blue button
      default: 'bg-[#0088CC] text-white hover:bg-[#0077B5] shadow-[0_1px_2px_rgba(0,0,0,0.08)]',
      // Destructive: Red button for dangerous actions
      destructive: 'bg-[#EF5350] text-white hover:bg-[#E53935] shadow-[0_1px_2px_rgba(0,0,0,0.08)]',
      // Outline: White button with blue border (Telegram style)
      outline: 'border border-[#0088CC]/20 bg-white text-[#0088CC] hover:bg-[#F0F8FF] hover:border-[#0088CC]/30',
      // Secondary: Light gray background
      secondary: 'bg-[#FAFAFA] text-[#000000] hover:bg-[#F0F0F0]',
      // Ghost: Transparent, hover shows background
      ghost: 'text-[#000000] hover:bg-[#F0F0F0]',
      // Link: Blue text, no background
      link: 'text-[#0088CC] hover:text-[#0077B5] hover:underline underline-offset-4',
    }

    const sizes = {
      default: 'h-[44px] px-[20px] text-[15px]',
      sm: 'h-[36px] px-[16px] text-[14px]',
      lg: 'h-[52px] px-[24px] text-[16px]',
      icon: 'h-[44px] w-[44px]',
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg
            className="mr-2 h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
