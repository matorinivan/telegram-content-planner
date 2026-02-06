'use client'

import { useRef, useState, useEffect } from 'react'
import { TextToolbar } from './TextToolbar'
import { ButtonEditor } from './ButtonEditor'
import { TelegramPreview } from './TelegramPreview'
import { InlineButton } from '@/types'

interface PostEditorProps {
  content: string
  onContentChange: (content: string) => void
  mediaUrl?: string | null
  buttons?: InlineButton[][] | null
  onButtonsChange?: (buttons: InlineButton[][]) => void
  channelName?: string
  channelUsername?: string
  showPreview?: boolean
}

export function PostEditor({
  content,
  onContentChange,
  mediaUrl,
  buttons = [],
  onButtonsChange,
  channelName,
  channelUsername,
  showPreview = true,
}: PostEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [previewCollapsed, setPreviewCollapsed] = useState(false)

  // Insert formatting tags around selected text or at cursor position
  const handleInsert = (before: string, after: string) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = content.substring(start, end)

    const newContent =
      content.substring(0, start) +
      before +
      selectedText +
      after +
      content.substring(end)

    onContentChange(newContent)

    // Set cursor position after the inserted tags
    setTimeout(() => {
      const newPosition = start + before.length + selectedText.length
      textarea.focus()
      textarea.setSelectionRange(newPosition, newPosition)
    }, 0)
  }

  // Insert link
  const handleInsertLink = (url: string, text: string) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const linkHtml = `<a href="${url}">${text}</a>`

    const newContent =
      content.substring(0, start) +
      linkHtml +
      content.substring(start)

    onContentChange(newContent)

    // Set cursor position after the link
    setTimeout(() => {
      const newPosition = start + linkHtml.length
      textarea.focus()
      textarea.setSelectionRange(newPosition, newPosition)
    }, 0)
  }

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault()
          handleInsert('<b>', '</b>')
          break
        case 'i':
          e.preventDefault()
          handleInsert('<i>', '</i>')
          break
        case 'u':
          e.preventDefault()
          handleInsert('<u>', '</u>')
          break
        case 'm':
          e.preventDefault()
          handleInsert('<code>', '</code>')
          break
        case 'k':
          e.preventDefault()
          // Link modal will be opened by TextToolbar
          break
      }
    }
  }

  return (
    <div className="space-y-4">
      <div className={`grid ${showPreview ? 'lg:grid-cols-2' : 'grid-cols-1'} gap-4`}>
        {/* Editor Panel */}
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium">
                Текст поста
              </label>
              <div className="text-xs text-muted-foreground">
                {content.length} символов
              </div>
            </div>

            {/* Toolbar */}
            <TextToolbar onInsert={handleInsert} onInsertLink={handleInsertLink} />

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => onContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Напишите текст поста... Используйте HTML теги для форматирования или кнопки выше."
              className="w-full min-h-[200px] px-4 py-3 mt-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-ring focus:border-transparent resize-y font-mono text-sm"
            />

            {/* Formatting Hints */}
            <div className="mt-2 text-xs text-muted-foreground space-y-1">
              <div className="font-medium">Горячие клавиши:</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <div><kbd className="px-1.5 py-0.5 bg-muted rounded">Ctrl+B</kbd> - Жирный</div>
                <div><kbd className="px-1.5 py-0.5 bg-muted rounded">Ctrl+I</kbd> - Курсив</div>
                <div><kbd className="px-1.5 py-0.5 bg-muted rounded">Ctrl+U</kbd> - Подчёркнутый</div>
                <div><kbd className="px-1.5 py-0.5 bg-muted rounded">Ctrl+M</kbd> - Моноширинный</div>
              </div>
            </div>
          </div>

          {/* Button Editor */}
          {onButtonsChange && (
            <ButtonEditor
              buttons={buttons || []}
              onChange={onButtonsChange}
            />
          )}
        </div>

        {/* Preview Panel */}
        {showPreview && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPreviewCollapsed(!previewCollapsed)}
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                {previewCollapsed ? '▶' : '▼'} Превью
              </button>
            </div>

            {!previewCollapsed && (
              <div className="sticky top-4">
                <TelegramPreview
                  content={content}
                  mediaUrl={mediaUrl}
                  buttons={buttons}
                  channelName={channelName}
                  channelUsername={channelUsername}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
