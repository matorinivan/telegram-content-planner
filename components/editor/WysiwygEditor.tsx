'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import Image from '@tiptap/extension-image'
import Mention from '@tiptap/extension-mention'
import { useState, useCallback, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { ButtonEditor } from './ButtonEditor'
import { InlineButton } from '@/types'
import { Button, Input } from '@/components/ui'
import { createSuggestion } from './suggestion'
import { AiTextGenerator } from '@/components/ai/AiTextGenerator'
import { AiImageGenerator } from '@/components/ai/AiImageGenerator'

// Динамический импорт EmojiPicker для избежания SSR проблем
const EmojiPicker = dynamic(() => import('emoji-picker-react'), { ssr: false })

// Mock данные для упоминаний
const mentionUsers = [
  { id: '1', label: '@john_doe' },
  { id: '2', label: '@jane_smith' },
  { id: '3', label: '@alex_brown' },
  { id: '4', label: '@sarah_johnson' },
  { id: '5', label: '@mike_wilson' },
]

// Mock данные для хештегов
const hashtagSuggestions = [
  { id: '1', label: '#маркетинг' },
  { id: '2', label: '#продажи' },
  { id: '3', label: '#бизнес' },
  { id: '4', label: '#telegram' },
  { id: '5', label: '#smm' },
  { id: '6', label: '#контент' },
  { id: '7', label: '#реклама' },
]

interface WysiwygEditorProps {
  content: string
  onContentChange: (content: string) => void
  mediaUrl?: string | null
  onMediaUrlChange?: (url: string | null) => void
  buttons?: InlineButton[][] | null
  onButtonsChange?: (buttons: InlineButton[][]) => void
  onPreviewClick?: () => void
}

export function WysiwygEditor({
  content,
  onContentChange,
  mediaUrl,
  onMediaUrlChange,
  buttons = [],
  onButtonsChange,
  onPreviewClick,
}: WysiwygEditorProps) {
  const [showLinkModal, setShowLinkModal] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [imageUrl, setImageUrl] = useState(mediaUrl || '')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showAiTextModal, setShowAiTextModal] = useState(false)
  const [showAiImageModal, setShowAiImageModal] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-500 underline hover:text-blue-600 cursor-pointer',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'rounded-lg max-w-full h-auto',
        },
      }),
      Placeholder.configure({
        placeholder: 'Начните писать текст поста...',
      }),
      // @ Mentions
      Mention.configure({
        HTMLAttributes: {
          class: 'mention text-primary font-medium',
        },
        suggestion: createSuggestion(mentionUsers),
      }),
      // # Hashtags
      Mention.extend({ name: 'hashtag' }).configure({
        HTMLAttributes: {
          class: 'hashtag text-primary font-medium',
        },
        suggestion: {
          ...createSuggestion(hashtagSuggestions),
          char: '#',
        },
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onContentChange(editor.getHTML())
    },
  })

  // Синхронизация content с редактором при редактировании поста
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [editor, content])

  // Синхронизация mediaUrl с imageUrl при редактировании поста
  useEffect(() => {
    if (mediaUrl !== undefined && mediaUrl !== null) {
      setImageUrl(mediaUrl)
    }
  }, [mediaUrl])

  const setLink = useCallback(() => {
    if (!editor) return

    const previousUrl = editor.getAttributes('link').href
    const selection = editor.state.selection
    const selectedText = editor.state.doc.textBetween(selection.from, selection.to)

    if (selectedText) {
      setLinkUrl(previousUrl || '')
      setShowLinkModal(true)
    }
  }, [editor])

  const handleSaveLink = () => {
    if (!editor) return

    if (linkUrl) {
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: linkUrl })
        .run()
    }

    setShowLinkModal(false)
    setLinkUrl('')
  }

  const removeLink = useCallback(() => {
    if (!editor) return
    editor.chain().focus().unsetLink().run()
  }, [editor])

  const handleImageUrlChange = (url: string) => {
    setImageUrl(url)
    if (onMediaUrlChange) {
      onMediaUrlChange(url || null)
    }
  }

  const handleEmojiSelect = (emojiData: any) => {
    if (!editor) return
    editor.chain().focus().insertContent(emojiData.emoji).run()
    setShowEmojiPicker(false)
  }

  const handleAiTextGenerate = (text: string) => {
    if (!editor) return
    editor.chain().focus().setContent(text).run()
  }

  const handleAiImageGenerate = (imageUrl: string) => {
    handleImageUrlChange(imageUrl)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      const file = files[0]
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (event) => {
          const dataUrl = event.target?.result as string
          handleImageUrlChange(dataUrl)
        }
        reader.readAsDataURL(file)
      }
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items
    if (!items) return

    // Проверяем, есть ли изображение в буфере обмена
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        e.preventDefault() // Предотвращаем вставку изображения как base64 в текст

        const file = items[i].getAsFile()
        if (file) {
          const reader = new FileReader()
          reader.onload = (event) => {
            const dataUrl = event.target?.result as string
            handleImageUrlChange(dataUrl)
          }
          reader.readAsDataURL(file)
        }
        break // Обрабатываем только первое изображение
      }
    }
  }

  if (!editor) {
    return null
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 p-2 bg-card border border-border rounded-lg">
            <Button
              type="button"
              variant={editor.isActive('bold') ? 'default' : 'ghost'}
              size="sm"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className="h-8 px-3"
            >
              <strong>B</strong>
            </Button>
            <Button
              type="button"
              variant={editor.isActive('italic') ? 'default' : 'ghost'}
              size="sm"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className="h-8 px-3"
            >
              <em>I</em>
            </Button>
            <Button
              type="button"
              variant={editor.isActive('strike') ? 'default' : 'ghost'}
              size="sm"
              onClick={() => editor.chain().focus().toggleStrike().run()}
              className="h-8 px-3"
            >
              <s>S</s>
            </Button>
            <Button
              type="button"
              variant={editor.isActive('code') ? 'default' : 'ghost'}
              size="sm"
              onClick={() => editor.chain().focus().toggleCode().run()}
              className="h-8 px-3 font-mono"
            >
              {'</>'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().unsetAllMarks().run()}
              className="h-8 px-3"
              title="Очистить форматирование"
            >
              ✕
            </Button>
            <div className="w-px h-6 bg-border" />
            <Button
              type="button"
              variant={editor.isActive('link') ? 'default' : 'ghost'}
              size="sm"
              onClick={setLink}
              className="h-8 px-3"
            >
              🔗
            </Button>
            {editor.isActive('link') && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={removeLink}
                className="h-8 px-3 text-red-500 hover:text-red-600"
              >
                Удалить ссылку
              </Button>
            )}
            <div className="w-px h-6 bg-border" />
            <div className="relative">
              <Button
                type="button"
                variant={showEmojiPicker ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="h-8 px-3"
              >
                😀
              </Button>
              {showEmojiPicker && (
                <div className="absolute top-full left-0 mt-2 z-50">
                  <EmojiPicker onEmojiClick={handleEmojiSelect} />
                </div>
              )}
            </div>
            <div className="w-px h-6 bg-border" />
          </div>


          {/* Editor Content */}
          <div className="relative">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium">Текст поста</label>
              <div className="text-xs text-muted-foreground">
                {editor.getText().length} символов
              </div>
            </div>
            <div onPaste={handlePaste} className="relative">
              <EditorContent
                editor={editor}
                className="prose prose-sm max-w-none min-h-[200px] px-4 py-3 bg-background border border-input rounded-lg focus-within:ring-2 focus-within:ring-ring focus-within:border-transparent"
              />

              {/* Floating AI Button */}
              {editor && (
                <button
                  type="button"
                  onClick={() => setShowAiTextModal(true)}
                  className="absolute bottom-4 right-4 z-10 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105"
                  title="AI помощник для генерации текста"
                >
                  <span className="text-lg">✨</span>
                  <span className="font-medium text-sm">AI</span>
                </button>
              )}
            </div>
          </div>

          {/* Image URL Input with Drag & Drop */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium">
                Изображение
              </label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAiImageModal(true)}
                  className="gap-1.5"
                >
                  <span>🎨</span>
                  <span>Генерировать AI</span>
                </Button>
                <label htmlFor="file-upload">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('file-upload')?.click()}
                    className="cursor-pointer"
                  >
                    📎 Прикрепить
                  </Button>
                </label>
              </div>
              <input
                id="file-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file && file.type.startsWith('image/')) {
                    const reader = new FileReader()
                    reader.onload = (event) => {
                      const dataUrl = event.target?.result as string
                      handleImageUrlChange(dataUrl)
                    }
                    reader.readAsDataURL(file)
                  }
                }}
              />
            </div>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative rounded-lg border-2 border-dashed transition-colors ${
                isDragging
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-transparent'
              }`}
            >
              <Input
                type="url"
                placeholder="https://example.com/image.jpg или перетащите файл"
                value={imageUrl}
                onChange={(e) => handleImageUrlChange(e.target.value)}
                className="border-none"
              />
              {isDragging && (
                <div className="absolute inset-0 flex items-center justify-center bg-primary/10 rounded-lg pointer-events-none">
                  <span className="text-sm font-medium text-primary">
                    📸 Отпустите для загрузки
                  </span>
                </div>
              )}
            </div>
            {imageUrl && (
              <div className="mt-2 relative">
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="rounded-lg max-h-40 object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleImageUrlChange('')}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* Button Editor */}
          {onButtonsChange && (
            <ButtonEditor buttons={buttons || []} onChange={onButtonsChange} />
          )}

          {/* Preview Button */}
          {onPreviewClick && (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onPreviewClick}
                className="w-full max-w-xs"
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                Предпросмотр в Telegram
              </Button>
            </div>
          )}
        </div>

      {/* Link Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowLinkModal(false)}
          />
          <div className="relative w-full max-w-md bg-card border border-border rounded-lg shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-semibold">Вставить ссылку</h3>

            <div>
              <label className="block text-sm font-medium mb-2">URL ссылки</label>
              <Input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <Button
                variant="ghost"
                onClick={() => setShowLinkModal(false)}
              >
                Отмена
              </Button>
              <Button onClick={handleSaveLink} disabled={!linkUrl}>
                Вставить
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* AI Text Generator Modal */}
      {showAiTextModal && (
        <AiTextGenerator
          onGenerate={handleAiTextGenerate}
          onClose={() => setShowAiTextModal(false)}
        />
      )}

      {/* AI Image Generator Modal */}
      {showAiImageModal && (
        <AiImageGenerator
          onGenerate={handleAiImageGenerate}
          onClose={() => setShowAiImageModal(false)}
          currentPostContent={editor?.getText() || ''}
        />
      )}
    </div>
  )
}
