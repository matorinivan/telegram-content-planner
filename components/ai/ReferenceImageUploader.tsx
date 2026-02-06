'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'

interface AnalysisResult {
  style: string
  styleDescription: string
  colors: string[]
  dominantColor: string
  composition: string
  mood: string
  suggestedKeywords: string[]
}

interface ReferenceImageUploaderProps {
  onGenerateFromReference: (prompt: string, analysis: AnalysisResult) => void
  onCancel: () => void
}

export function ReferenceImageUploader({
  onGenerateFromReference,
  onCancel,
}: ReferenceImageUploaderProps) {
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [suggestedPrompt, setSuggestedPrompt] = useState('')
  const [editedPrompt, setEditedPrompt] = useState('')
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [analysisError, setAnalysisError] = useState<string | null>(null)

  async function handleFileSelect(file: File) {
    // Validate file
    if (!file.type.startsWith('image/')) {
      setUploadError('Можно загружать только изображения')
      return
    }

    if (file.size > 20 * 1024 * 1024) {
      setUploadError('Размер изображения не должен превышать 20MB')
      return
    }

    setUploadError(null)
    setIsUploading(true)

    try {
      // Upload to Vercel Blob
      const formData = new FormData()
      formData.append('file', file)

      const uploadResponse = await fetch('/api/templates/upload', {
        method: 'POST',
        body: formData,
      })

      if (!uploadResponse.ok) {
        const error = await uploadResponse.json()
        throw new Error(error.error || 'Ошибка загрузки')
      }

      const uploadData = await uploadResponse.json()
      setUploadedImageUrl(uploadData.url)

      // Automatically start analysis after upload
      await analyzeImage(uploadData.url)

    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Ошибка загрузки')
    } finally {
      setIsUploading(false)
    }
  }

  async function analyzeImage(imageUrl: string) {
    setIsAnalyzing(true)
    setAnalysisError(null)

    try {
      const response = await fetch('/api/ai/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Ошибка анализа')
      }

      const data = await response.json()
      setAnalysis(data.analysis)
      setSuggestedPrompt(data.suggestedPrompt)
      setEditedPrompt(data.suggestedPrompt)

    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Ошибка анализа')
    } finally {
      setIsAnalyzing(false)
    }
  }

  function handleReset() {
    setUploadedImageUrl(null)
    setAnalysis(null)
    setSuggestedPrompt('')
    setEditedPrompt('')
    setUploadError(null)
    setAnalysisError(null)
  }

  return (
    <div className="reference-image-uploader">
      {/* Upload Zone (if no image uploaded) */}
      {!uploadedImageUrl && (
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
          }`}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            const file = e.dataTransfer.files[0]
            if (file) handleFileSelect(file)
          }}
        >
          {isUploading ? (
            <div>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
              <p className="text-gray-600">Загрузка изображения...</p>
            </div>
          ) : (
            <>
              <div className="text-6xl mb-4">🖼️</div>
              <h3 className="text-lg font-semibold mb-2">
                Загрузите референсное изображение
              </h3>
              <p className="text-gray-600 mb-4">
                Перетащите изображение сюда или нажмите кнопку ниже
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleFileSelect(file)
                }}
                className="hidden"
                id="reference-file-input"
              />
              <label htmlFor="reference-file-input">
                <Button as="span" className="cursor-pointer">
                  📁 Выбрать файл
                </Button>
              </label>
              <p className="text-xs text-gray-500 mt-3">
                Поддерживаются: JPG, PNG, WEBP (макс. 20MB)
              </p>
            </>
          )}

          {uploadError && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600">❌ {uploadError}</p>
            </div>
          )}
        </div>
      )}

      {/* Uploaded Image + Analysis */}
      {uploadedImageUrl && (
        <div className="space-y-6">
          {/* Image Preview */}
          <div className="relative">
            <img
              src={uploadedImageUrl}
              alt="Reference"
              className="w-full max-h-96 object-contain rounded-lg border"
            />
            <button
              onClick={handleReset}
              className="absolute top-2 right-2 bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-sm hover:bg-white transition-colors"
            >
              🔄 Загрузить другое
            </button>
          </div>

          {/* Analysis Loading */}
          {isAnalyzing && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-3" />
              <p className="text-blue-800 font-medium">Анализируем изображение...</p>
              <p className="text-sm text-blue-600 mt-1">Это займет 5-10 секунд</p>
            </div>
          )}

          {/* Analysis Error */}
          {analysisError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600">❌ {analysisError}</p>
              <Button
                variant="outline"
                onClick={() => uploadedImageUrl && analyzeImage(uploadedImageUrl)}
                className="mt-3"
                size="sm"
              >
                Попробовать снова
              </Button>
            </div>
          )}

          {/* Analysis Results */}
          {analysis && !isAnalyzing && (
            <div className="space-y-4">
              {/* Style */}
              <div className="bg-white border rounded-lg p-4">
                <h4 className="font-semibold mb-2">🎨 Стиль</h4>
                <p className="text-lg font-medium text-blue-600 mb-1">
                  {analysis.style}
                </p>
                <p className="text-sm text-gray-600">
                  {analysis.styleDescription}
                </p>
              </div>

              {/* Color Palette */}
              <div className="bg-white border rounded-lg p-4">
                <h4 className="font-semibold mb-3">🎨 Цветовая палитра</h4>
                <div className="flex gap-2">
                  {analysis.colors.map((color, index) => (
                    <div key={index} className="flex-1">
                      <div
                        className="h-16 rounded-lg border-2 transition-all"
                        style={{
                          backgroundColor: color,
                          borderColor: color === analysis.dominantColor ? '#3B82F6' : 'transparent'
                        }}
                        title={color}
                      />
                      <p className="text-xs text-center mt-1 font-mono">
                        {color}
                      </p>
                      {color === analysis.dominantColor && (
                        <p className="text-xs text-center text-blue-600 font-medium">
                          основной
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Composition */}
              <div className="bg-white border rounded-lg p-4">
                <h4 className="font-semibold mb-2">📐 Композиция</h4>
                <p className="text-sm text-gray-700">{analysis.composition}</p>
              </div>

              {/* Mood */}
              <div className="bg-white border rounded-lg p-4">
                <h4 className="font-semibold mb-2">✨ Настроение</h4>
                <p className="text-sm text-gray-700">{analysis.mood}</p>
              </div>

              {/* Keywords */}
              <div className="bg-white border rounded-lg p-4">
                <h4 className="font-semibold mb-2">🔑 Ключевые слова</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.suggestedKeywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>

              {/* Generated Prompt */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold mb-2">💡 Сгенерированный промпт</h4>
                <textarea
                  value={editedPrompt}
                  onChange={(e) => setEditedPrompt(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                  rows={4}
                />
                <p className="text-xs text-gray-600 mt-2">
                  Вы можете отредактировать промпт перед генерацией
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={onCancel}
                  className="flex-1"
                >
                  Отмена
                </Button>
                <Button
                  onClick={() => onGenerateFromReference(editedPrompt, analysis)}
                  disabled={!editedPrompt.trim()}
                  className="flex-1 gap-2"
                >
                  <span>🎨</span>
                  Генерировать похожее
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
