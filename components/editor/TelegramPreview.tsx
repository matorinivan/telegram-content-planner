'use client'

import { Post, InlineButton } from '@/types'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface TelegramPreviewProps {
  content: string
  mediaUrl?: string | null
  buttons?: InlineButton[][] | null
  channelName?: string
  channelUsername?: string
}

const TelegramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
  </svg>
)

// Рекурсивная функция для парсинга HTML в JSX (Telegram-style)
function parseHtmlToJsx(html: string): React.ReactNode {
  if (!html) return null

  const elements: React.ReactNode[] = []
  const parser = new DOMParser()
  const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html')
  const container = doc.body.firstChild as HTMLElement

  function processNode(node: ChildNode, key: number): React.ReactNode {
    // Текстовый узел
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent
    }

    // Элемент
    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as HTMLElement
      const children: React.ReactNode[] = []

      element.childNodes.forEach((child, index) => {
        const processed = processNode(child, index)
        if (processed) children.push(processed)
      })

      const childContent = children.length > 0 ? children : null

      switch (element.tagName.toLowerCase()) {
        case 'p':
          return (
            <p key={key} className="my-[0.5em] first:mt-0 last:mb-0">
              {childContent}
            </p>
          )
        case 'br':
          return <br key={key} />
        case 'strong':
        case 'b':
          return <strong key={key} className="font-semibold">{childContent}</strong>
        case 'em':
        case 'i':
          return <em key={key} className="italic">{childContent}</em>
        case 'u':
          return <u key={key} className="underline">{childContent}</u>
        case 's':
          return <s key={key} className="line-through">{childContent}</s>
        case 'code':
          return (
            <code key={key} className="px-1.5 py-0.5 bg-[#EFEFF4] rounded text-[13px] font-mono text-black">
              {childContent}
            </code>
          )
        case 'pre':
          return (
            <pre key={key} className="my-1 px-3 py-2 bg-[#EFEFF4] rounded-lg text-[13px] font-mono whitespace-pre-wrap text-black">
              {childContent}
            </pre>
          )
        case 'a':
          const href = element.getAttribute('href') || '#'
          return (
            <a key={key} href={href} className="text-[#007AFF] no-underline hover:underline" target="_blank" rel="noopener noreferrer">
              {childContent}
            </a>
          )
        case 'span':
          // Для mentions и hashtags
          const className = element.getAttribute('class') || ''
          if (className.includes('mention') || className.includes('hashtag')) {
            return (
              <span key={key} className="text-[#007AFF] font-medium">
                {childContent}
              </span>
            )
          }
          return <span key={key}>{childContent}</span>
        default:
          return <span key={key}>{childContent}</span>
      }
    }

    return null
  }

  if (container) {
    container.childNodes.forEach((child, index) => {
      const processed = processNode(child, index)
      if (processed) elements.push(processed)
    })
  }

  return elements.length > 0 ? elements : html
}

export function TelegramPreview({
  content,
  mediaUrl,
  buttons,
  channelName = 'Мой канал',
  channelUsername = '@my_channel',
}: TelegramPreviewProps) {
  const now = new Date()

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="mb-3 text-xs font-medium text-[#8E8E93] text-center uppercase tracking-wide">
        Превью Telegram
      </div>

      {/* Telegram Message Container - Exact Light Theme Copy (from screenshots) */}
      <div className="bg-white rounded-[18px] shadow-[0_0.5px_0_0_rgba(0,0,0,0.04),0_2px_4px_rgba(0,0,0,0.08)] overflow-hidden">
        {/* Channel Header - Telegram Light Theme */}
        <div className="flex items-center gap-[10px] px-[12px] py-[8px] border-b border-[#E5E5EA] bg-[#FAFAFA]">
          <div className="w-[40px] h-[40px] rounded-full bg-[#0088CC] flex items-center justify-center flex-shrink-0">
            <TelegramIcon className="w-[22px] h-[22px] text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-[16px] text-black truncate leading-[20px]">{channelName}</div>
            <div className="text-[13px] text-[#8E8E93] truncate leading-[16px]">{channelUsername}</div>
          </div>
          <div className="text-[11px] text-[#8E8E93] leading-[14px]">
            {format(now, 'HH:mm', { locale: ru })}
          </div>
        </div>

        {/* Message Content */}
        <div className="bg-white">
          {/* Media */}
          {mediaUrl && (
            <div className="w-full">
              <img
                src={mediaUrl}
                alt="Post media"
                className="w-full max-h-[400px] object-cover"
              />
            </div>
          )}

          {/* Text Content */}
          <div className="px-[12px] py-[10px]">
            {content && (
              <div className="text-[15px] leading-[21px] text-[#000000] whitespace-pre-wrap break-words">
                {parseHtmlToJsx(content)}
              </div>
            )}

            {/* Inline Buttons - Telegram Style (from screenshots) */}
            {buttons && buttons.length > 0 && (
              <div className="mt-[8px] space-y-[4px]">
                {buttons.map((row, rowIndex) => (
                  <div key={rowIndex} className="flex gap-[4px]">
                    {row.map((button, colIndex) => (
                      <button
                        key={colIndex}
                        type="button"
                        className="flex-1 px-[16px] py-[10px] bg-[#FFFFFF] text-[#0088CC] border border-[#0088CC]/20 rounded-[10px] hover:bg-[#F0F8FF] transition-colors text-[14px] font-medium text-center leading-[17px]"
                      >
                        {button.text}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* Empty state */}
            {!content && !mediaUrl && (
              <div className="text-center text-[#8E8E93] py-8 text-[15px]">
                Начните писать текст или добавьте изображение
              </div>
            )}
          </div>
        </div>

        {/* Message Footer - Telegram Style (from screenshots) */}
        <div className="px-[12px] pb-[6px] pt-[4px] flex items-center justify-end text-[11px] text-[#8E8E93] leading-[14px]">
          <div className="flex items-center gap-[6px]">
            <span className="flex items-center gap-[3px]">
              <svg width="12" height="8" viewBox="0 0 14 10" fill="none" className="text-[#8E8E93] opacity-70">
                <path d="M0.5 5C0.5 5 2.91667 1 7 1C11.0833 1 13.5 5 13.5 5C13.5 5 11.0833 9 7 9C2.91667 9 0.5 5 0.5 5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="7" cy="5" r="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="opacity-70">0</span>
            </span>
            <span className="opacity-50">•</span>
            <span className="opacity-70">
              {format(now, 'HH:mm', { locale: ru })}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
