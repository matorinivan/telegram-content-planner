'use client'

import { useState } from 'react'

interface TextToolbarProps {
  onInsert: (before: string, after: string) => void
  onInsertLink: (url: string, text: string) => void
}

const Bold = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/>
    <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/>
  </svg>
)

const Italic = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="19" y1="4" x2="10" y2="4"/>
    <line x1="14" y1="20" x2="5" y2="20"/>
    <line x1="15" y1="4" x2="9" y2="20"/>
  </svg>
)

const Code = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="16 18 22 12 16 6"/>
    <polyline points="8 6 2 12 8 18"/>
  </svg>
)

const Link = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>
)

const Underline = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3"/>
    <line x1="4" y1="21" x2="20" y2="21"/>
  </svg>
)

const Strikethrough = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M16 4H9a3 3 0 0 0-2.83 4"/>
    <path d="M14 12a4 4 0 0 1 0 8H6"/>
    <line x1="4" y1="12" x2="20" y2="12"/>
  </svg>
)

export function TextToolbar({ onInsert, onInsertLink }: TextToolbarProps) {
  const [showLinkModal, setShowLinkModal] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [linkText, setLinkText] = useState('')

  const handleLinkSubmit = () => {
    if (linkUrl && linkText) {
      onInsertLink(linkUrl, linkText)
      setLinkUrl('')
      setLinkText('')
      setShowLinkModal(false)
    }
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-1 p-2 border border-border rounded-lg bg-muted/30">
        {/* Bold */}
        <button
          type="button"
          onClick={() => onInsert('<b>', '</b>')}
          className="p-2 hover:bg-muted rounded transition-colors"
          title="Жирный (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </button>

        {/* Italic */}
        <button
          type="button"
          onClick={() => onInsert('<i>', '</i>')}
          className="p-2 hover:bg-muted rounded transition-colors"
          title="Курсив (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </button>

        {/* Underline */}
        <button
          type="button"
          onClick={() => onInsert('<u>', '</u>')}
          className="p-2 hover:bg-muted rounded transition-colors"
          title="Подчёркнутый (Ctrl+U)"
        >
          <Underline className="w-4 h-4" />
        </button>

        {/* Strikethrough */}
        <button
          type="button"
          onClick={() => onInsert('<s>', '</s>')}
          className="p-2 hover:bg-muted rounded transition-colors"
          title="Зачёркнутый"
        >
          <Strikethrough className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Code */}
        <button
          type="button"
          onClick={() => onInsert('<code>', '</code>')}
          className="p-2 hover:bg-muted rounded transition-colors"
          title="Моноширинный (Ctrl+M)"
        >
          <Code className="w-4 h-4" />
        </button>

        {/* Pre (code block) */}
        <button
          type="button"
          onClick={() => onInsert('<pre>', '</pre>')}
          className="p-2 hover:bg-muted rounded transition-colors font-mono text-xs"
          title="Блок кода"
        >
          PRE
        </button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Link */}
        <button
          type="button"
          onClick={() => setShowLinkModal(true)}
          className="p-2 hover:bg-muted rounded transition-colors"
          title="Ссылка (Ctrl+K)"
        >
          <Link className="w-4 h-4" />
        </button>
      </div>

      {/* Link Modal */}
      {showLinkModal && (
        <div className="absolute top-full left-0 mt-2 p-4 bg-white dark:bg-gray-800 border border-border rounded-lg shadow-lg z-20 w-80">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Текст ссылки</label>
              <input
                type="text"
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
                placeholder="Нажмите здесь"
                className="w-full px-3 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-transparent"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">URL</label>
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-3 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-transparent"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleLinkSubmit()
                  if (e.key === 'Escape') setShowLinkModal(false)
                }}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowLinkModal(false)
                  setLinkUrl('')
                  setLinkText('')
                }}
                className="px-3 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={handleLinkSubmit}
                disabled={!linkUrl || !linkText}
                className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Вставить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
