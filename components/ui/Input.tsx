'use client'

import { cn } from '@/lib/utils'
import { InputHTMLAttributes, forwardRef } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, id, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={id}
            className="block text-[15px] font-medium mb-[8px] text-[#000000]"
          >
            {label}
          </label>
        )}
        <input
          type={type}
          className={cn(
            // Telegram-style input: rounded corners, light border, blue focus
            'flex h-[44px] w-full rounded-[10px] border border-[#E5E5EA] bg-white px-[16px] py-[12px] text-[15px] text-[#000000] transition-all duration-200',
            'file:border-0 file:bg-transparent file:text-[15px] file:font-medium',
            'placeholder:text-[#8E8E93]',
            'focus-visible:outline-none focus-visible:border-[#0088CC] focus-visible:ring-2 focus-visible:ring-[#0088CC]/20',
            'disabled:cursor-not-allowed disabled:opacity-40 disabled:bg-[#FAFAFA]',
            error && 'border-[#EF5350] focus-visible:border-[#EF5350] focus-visible:ring-[#EF5350]/20',
            className
          )}
          ref={ref}
          id={id}
          {...props}
        />
        {error && (
          <p className="mt-[8px] text-[14px] text-[#EF5350]">{error}</p>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'
