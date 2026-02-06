'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { WritingStyleType, LengthType } from '@/lib/ai/prompts'
import { WRITING_STYLES, LENGTH_CONFIGS } from '@/lib/ai/prompts'

interface AiTextGeneratorProps {
  onGenerate: (text: string) => void
  onClose: () => void
}

export function AiTextGenerator({ onGenerate, onClose }: AiTextGeneratorProps) {
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState<WritingStyleType>('business')
  const [length, setLength] = useState<LengthType>('medium')
  const [useEmojis, setUseEmojis] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Пожалуйста, введите тему поста')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/generate-text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, style, length, useEmojis }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Не удалось сгенерировать текст')
      }

      onGenerate(data.text)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Произошла ошибка')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Генерация текста с AI ✨
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          {/* Prompt Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              О чем пост?
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Например: Новый релиз нашего продукта"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none min-h-[100px] resize-none"
              disabled={isLoading}
            />
          </div>

          {/* Style Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Стиль написания
            </label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as WritingStyleType)}
              disabled={isLoading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
            >
              {Object.entries(WRITING_STYLES).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.emoji} {config.name} - {config.description}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {WRITING_STYLES[style].description}
            </p>
          </div>

          {/* Length Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Длина поста
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setLength('short')}
                disabled={isLoading}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  length === 'short'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="block">Короткий</span>
                <span className={`block text-xs mt-1 ${
                  length === 'short' ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  {LENGTH_CONFIGS.short.chars}
                </span>
              </button>
              <button
                onClick={() => setLength('medium')}
                disabled={isLoading}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  length === 'medium'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="block">Средний</span>
                <span className={`block text-xs mt-1 ${
                  length === 'medium' ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  {LENGTH_CONFIGS.medium.chars}
                </span>
              </button>
              <button
                onClick={() => setLength('long')}
                disabled={isLoading}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  length === 'long'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="block">Длинный</span>
                <span className={`block text-xs mt-1 ${
                  length === 'long' ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  {LENGTH_CONFIGS.long.chars}
                </span>
              </button>
            </div>
          </div>

          {/* Emoji Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="use-emojis"
              checked={useEmojis}
              onChange={(e) => setUseEmojis(e.target.checked)}
              disabled={isLoading}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
            <label htmlFor="use-emojis" className="text-sm text-gray-700 cursor-pointer">
              Использовать смайлики 😊
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1"
            >
              Отмена
            </Button>
            <Button
              variant="default"
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="flex-1 gap-2"
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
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
                  Генерация...
                </>
              ) : (
                <>
                  <span>✨</span>
                  Генерировать
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
