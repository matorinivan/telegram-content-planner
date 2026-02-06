'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { IMAGE_STYLES, type ImageStyleType } from '@/lib/ai/prompts'
import { TemplateSelector } from './TemplateSelector'
import { Template } from '@/types'
import { X, Plus, Square, LayoutPanelTop } from 'lucide-react'

interface AiImageGeneratorProps {
  onGenerate: (imageUrl: string) => void
  onClose: () => void
  currentPostContent?: string
}

type SizeType = '1024x1024' | '1536x1024' | '1024x1536'
type QualityType = 'auto' | 'high' | 'medium' | 'low'

interface AttachedImage {
  url: string
  name: string
}

// Format icons mapping
const FORMAT_ICONS = {
  '1024x1024': { label: '1:1', icon: '□' },
  '1536x1024': { label: '3:2', icon: '▬' },
  '1024x1536': { label: '2:3', icon: '▮' },
}

export function AiImageGenerator({ onGenerate, onClose, currentPostContent }: AiImageGeneratorProps) {
  // Core states
  const [prompt, setPrompt] = useState('')
  const [attachedImages, setAttachedImages] = useState<AttachedImage[]>([])
  const [style, setStyle] = useState<ImageStyleType>('realistic')
  const [size, setSize] = useState<SizeType>('1024x1024')
  const [quality, setQuality] = useState<QualityType>('auto')

  // UI states
  const [showPlusMenu, setShowPlusMenu] = useState(false)
  const [showFormatSelector, setShowFormatSelector] = useState(false)
  const [showQualitySelector, setShowQualitySelector] = useState(false)
  const [showStyleSelector, setShowStyleSelector] = useState(false)
  const [showTemplatesModal, setShowTemplatesModal] = useState(false)

  // Loading and result states
  const [isLoading, setIsLoading] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)

  // Refs for click outside detection
  const plusMenuRef = useRef<HTMLDivElement>(null)
  const formatSelectorRef = useRef<HTMLDivElement>(null)
  const qualitySelectorRef = useRef<HTMLDivElement>(null)
  const styleSelectorRef = useRef<HTMLDivElement>(null)

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(event.target as Node)) {
        setShowPlusMenu(false)
      }
      if (formatSelectorRef.current && !formatSelectorRef.current.contains(event.target as Node)) {
        setShowFormatSelector(false)
      }
      if (qualitySelectorRef.current && !qualitySelectorRef.current.contains(event.target as Node)) {
        setShowQualitySelector(false)
      }
      if (styleSelectorRef.current && !styleSelectorRef.current.contains(event.target as Node)) {
        setShowStyleSelector(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Handle image attachment
  const handleAttachImage = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.multiple = true

    input.onchange = async (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || [])

      setIsUploadingImage(true)
      setError(null)

      for (const file of files) {
        try {
          // Validate
          if (!file.type.startsWith('image/')) {
            setError('Можно загружать только изображения')
            continue
          }

          if (file.size > 20 * 1024 * 1024) {
            setError('Размер файла не должен превышать 20MB')
            continue
          }

          // Upload to Blob
          const formData = new FormData()
          formData.append('file', file)

          const response = await fetch('/api/templates/upload', {
            method: 'POST',
            body: formData,
          })

          if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.error || 'Ошибка загрузки')
          }

          const data = await response.json()

          setAttachedImages(prev => [...prev, {
            url: data.url,
            name: file.name
          }])
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Ошибка загрузки')
        }
      }

      setIsUploadingImage(false)
    }

    input.click()
  }

  const removeAttachedImage = (index: number) => {
    setAttachedImages(prev => prev.filter((_, i) => i !== index))
  }

  // Handle generation
  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError(attachedImages.length > 0 ? 'Введите описание изменений' : 'Введите описание изображения')
      return
    }

    setIsLoading(true)
    setError(null)
    setWarning(null)
    setGeneratedImage(null)

    try {
      const imageUrls = attachedImages.length > 0 ? attachedImages.map(img => img.url) : undefined

      const response = await fetch('/api/ai/edit-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrls,
          prompt,
          style,
          size,
          quality
        })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Не удалось сгенерировать изображение')

      setGeneratedImage(data.imageUrl)
      if (data.warning) setWarning(data.warning)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Произошла ошибка')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUse = () => {
    if (generatedImage) {
      onGenerate(generatedImage)
      onClose()
    }
  }

  const handleRegenerate = () => {
    setGeneratedImage(null)
    setWarning(null)
    setError(null)
  }

  const handleSelectTemplate = (template: Template) => {
    setShowTemplatesModal(false)

    if (template.type === 'IMAGE_TEMPLATE' && template.imageUrl) {
      onGenerate(template.imageUrl)
      onClose()
    } else if (template.type === 'BRAND_STYLE' && template.style) {
      setStyle(template.style as ImageStyleType)
      if (template.prompt) {
        setPrompt(template.prompt)
      }
    }
  }

  // Render result screen
  if (generatedImage) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b">
            <h3 className="text-lg font-semibold">Результат</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Generated Image */}
          <div className="p-6">
            <img
              src={generatedImage}
              alt="Generated"
              className="w-full rounded-lg border"
            />

            {warning && (
              <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">⚠️ {warning}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 px-6 py-4 border-t bg-gray-50">
            <Button
              variant="outline"
              onClick={handleRegenerate}
              className="flex-1"
            >
              Перегенерировать
            </Button>
            <Button
              onClick={handleUse}
              className="flex-1"
            >
              Использовать
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Render main form
  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b">
            <h3 className="text-lg font-semibold">Генерация изображения 🎨</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <div className="p-6 space-y-4">
            {/* Prompt textarea with compact buttons */}
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Опишите изображение или изменения..."
                className="w-full px-4 py-3 pb-12 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={5}
              />

              {/* Generate from post text button (top-right) */}
              {currentPostContent && !prompt && (
                <button
                  onClick={() => {
                    // Auto-fill prompt based on post content
                    const simplifiedPrompt = currentPostContent.replace(/<[^>]*>/g, '').substring(0, 200)
                    setPrompt(`Create an image for: ${simplifiedPrompt}`)
                  }}
                  className="absolute top-3 right-3 px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5"
                >
                  <span>✨</span>
                  <span>Из текста поста</span>
                </button>
              )}

              {/* Compact buttons in bottom-left corner */}
              <div className="absolute bottom-3 left-3 flex gap-1.5">
                {/* 1. Plus menu button */}
<div className="relative" ref={plusMenuRef}>
                  <button
                    onClick={() => {
                      setShowPlusMenu(!showPlusMenu)
                      setShowFormatSelector(false)
                      setShowQualitySelector(false)
                      setShowStyleSelector(false)
                    }}
                    className="flex items-center justify-center w-7 h-7 bg-white border border-gray-300 hover:border-blue-500 hover:bg-blue-50 rounded-md transition-all shadow-sm"
                    disabled={isUploadingImage}
                    title="Прикрепить"
                  >
                    <Plus className="w-4 h-4 text-gray-600" />
                  </button>

                  {showPlusMenu && (
                    <div className="absolute bottom-full mb-1 left-0 bg-white shadow-xl rounded-lg border min-w-[220px] z-50">
                      <button
                        onClick={() => {
                          setShowPlusMenu(false)
                          handleAttachImage()
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 text-sm"
                      >
                        <span className="text-lg">📎</span>
                        <span>Прикрепить изображение</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowPlusMenu(false)
                          setShowTemplatesModal(true)
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 border-t text-sm"
                      >
                        <span className="text-lg">📦</span>
                        <span>Выбрать шаблон</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* 2. Format selector */}
                <div className="relative" ref={formatSelectorRef}>
                  <button
                    onClick={() => {
                      setShowFormatSelector(!showFormatSelector)
                      setShowPlusMenu(false)
                      setShowQualitySelector(false)
                      setShowStyleSelector(false)
                    }}
                    className="flex items-center gap-1.5 px-2.5 h-7 bg-white border border-gray-300 hover:border-blue-500 hover:bg-blue-50 rounded-md transition-all shadow-sm"
                    title="Формат"
                  >
                    <span className="text-base">{FORMAT_ICONS[size].icon}</span>
                    <span className="text-xs font-medium text-gray-700">{FORMAT_ICONS[size].label}</span>
                  </button>

                  {showFormatSelector && (
                    <div className="absolute bottom-full mb-1 left-0 bg-white shadow-xl rounded-lg border min-w-[180px] z-50">
                      {(Object.keys(FORMAT_ICONS) as SizeType[]).map((sizeKey) => (
                        <button
                          key={sizeKey}
                          onClick={() => {
                            setSize(sizeKey)
                            setShowFormatSelector(false)
                          }}
                          className={`w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 ${
                            size === sizeKey ? 'bg-blue-50' : ''
                          } ${sizeKey !== '1024x1024' ? 'border-t' : ''}`}
                        >
                          <span className="text-lg">{FORMAT_ICONS[sizeKey].icon}</span>
                          <span className="text-sm">{FORMAT_ICONS[sizeKey].label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3. Quality selector */}
                <div className="relative" ref={qualitySelectorRef}>
                  <button
                    onClick={() => {
                      setShowQualitySelector(!showQualitySelector)
                      setShowPlusMenu(false)
                      setShowFormatSelector(false)
                      setShowStyleSelector(false)
                    }}
                    className="flex items-center gap-1.5 px-2.5 h-7 bg-white border border-gray-300 hover:border-blue-500 hover:bg-blue-50 rounded-md transition-all shadow-sm"
                    title="Качество"
                  >
                    {quality === 'auto' && (
                      <>
                        <span className="text-sm">🔄</span>
                        <span className="text-xs font-medium text-gray-700">Auto</span>
                      </>
                    )}
                    {quality === 'high' && (
                      <>
                        <span className="text-sm">✨</span>
                        <span className="text-xs font-medium text-gray-700">High</span>
                      </>
                    )}
                    {quality === 'medium' && (
                      <>
                        <span className="text-sm">⚡</span>
                        <span className="text-xs font-medium text-gray-700">Medium</span>
                      </>
                    )}
                    {quality === 'low' && (
                      <>
                        <span className="text-sm">💨</span>
                        <span className="text-xs font-medium text-gray-700">Low</span>
                      </>
                    )}
                  </button>

                  {showQualitySelector && (
                    <div className="absolute bottom-full mb-1 left-0 bg-white shadow-xl rounded-lg border min-w-[150px] z-50">
                      <button
                        onClick={() => {
                          setQuality('auto')
                          setShowQualitySelector(false)
                        }}
                        className={`w-full px-4 py-3 text-left hover:bg-gray-50 ${
                          quality === 'auto' ? 'bg-blue-50' : ''
                        }`}
                      >
                        <span className="text-sm">🔄 Auto</span>
                      </button>
                      <button
                        onClick={() => {
                          setQuality('high')
                          setShowQualitySelector(false)
                        }}
                        className={`w-full px-4 py-3 text-left hover:bg-gray-50 border-t ${
                          quality === 'high' ? 'bg-blue-50' : ''
                        }`}
                      >
                        <span className="text-sm">✨ High</span>
                      </button>
                      <button
                        onClick={() => {
                          setQuality('medium')
                          setShowQualitySelector(false)
                        }}
                        className={`w-full px-4 py-3 text-left hover:bg-gray-50 border-t ${
                          quality === 'medium' ? 'bg-blue-50' : ''
                        }`}
                      >
                        <span className="text-sm">⚡ Medium</span>
                      </button>
                      <button
                        onClick={() => {
                          setQuality('low')
                          setShowQualitySelector(false)
                        }}
                        className={`w-full px-4 py-3 text-left hover:bg-gray-50 border-t ${
                          quality === 'low' ? 'bg-blue-50' : ''
                        }`}
                      >
                        <span className="text-sm">💨 Low</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* 4. Style selector */}
                <div className="relative" ref={styleSelectorRef}>
                  <button
                    onClick={() => {
                      setShowStyleSelector(!showStyleSelector)
                      setShowPlusMenu(false)
                      setShowFormatSelector(false)
                      setShowQualitySelector(false)
                    }}
                    className="flex items-center gap-1.5 px-2.5 h-7 bg-white border border-gray-300 hover:border-blue-500 hover:bg-blue-50 rounded-md transition-all shadow-sm max-w-[130px]"
                    title="Стиль"
                  >
                    <span className="text-sm">{IMAGE_STYLES[style].emoji}</span>
                    <span className="text-xs font-medium text-gray-700 truncate">{IMAGE_STYLES[style].name}</span>
                  </button>

                  {showStyleSelector && (
                    <div className="absolute bottom-full mb-1 left-0 bg-white shadow-xl rounded-lg border p-2 z-50">
                      <div className="grid grid-cols-2 gap-1 max-h-[300px] overflow-y-auto">
                        {Object.entries(IMAGE_STYLES).map(([key, styleConfig]) => (
                          <button
                            key={key}
                            onClick={() => {
                              setStyle(key as ImageStyleType)
                              setShowStyleSelector(false)
                            }}
                            className={`px-3 py-2 text-left hover:bg-gray-50 rounded flex items-center gap-2 ${
                              style === key ? 'bg-blue-50 border border-blue-200' : ''
                            }`}
                          >
                            <span className="text-lg">{styleConfig.emoji}</span>
                            <span className="text-xs whitespace-nowrap">{styleConfig.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Attached images preview */}
            {attachedImages.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Прикрепленные изображения ({attachedImages.length})
                </label>
                <div className="flex gap-2 flex-wrap">
                  {attachedImages.map((img, index) => (
                    <div key={index} className="relative w-24 h-24 rounded border group">
                      <img
                        src={img.url}
                        alt={img.name}
                        className="w-full h-full object-cover rounded"
                      />
                      <button
                        onClick={() => removeAttachedImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Info box */}
            <div className={`rounded-lg p-3 ${
              attachedImages.length > 0 ? 'bg-blue-50 border border-blue-200' : 'bg-purple-50 border border-purple-200'
            }`}>
              {attachedImages.length > 0 ? (
                <p className="text-sm text-blue-800">
                  ✏️ gpt-image-1.5 отредактирует {attachedImages.length} изображени{attachedImages.length === 1 ? 'е' : 'я'}
                </p>
              ) : (
                <p className="text-sm text-purple-800">
                  ✨ gpt-image-1.5 создаст новое изображение с нуля
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">❌ {error}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-3 px-6 py-4 border-t bg-gray-50">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Отмена
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="flex-1"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⚙️</span>
                  Обработка...
                </span>
              ) : attachedImages.length > 0 ? (
                '✏️ Редактировать'
              ) : (
                '✨ Создать'
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Templates modal */}
      {showTemplatesModal && (
        <TemplateSelector
          onSelectTemplate={handleSelectTemplate}
          onClose={() => setShowTemplatesModal(false)}
        />
      )}
    </>
  )
}
