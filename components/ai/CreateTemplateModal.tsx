'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Template, TemplateType } from '@/types'
import { IMAGE_STYLES, ImageStyleType } from '@/lib/ai/prompts'

interface CreateTemplateModalProps {
  template?: Template | null
  onClose: () => void
  onSave: (template: Template) => void
}

interface FormData {
  name: string
  description: string
  type: TemplateType
  imageUrl: string
  prompt: string
  style: string
  logoUrl: string
  position: string
}

export function CreateTemplateModal({
  template,
  onClose,
  onSave,
}: CreateTemplateModalProps) {
  const [formData, setFormData] = useState<FormData>({
    name: template?.name || '',
    description: template?.description || '',
    type: template?.type || 'IMAGE_TEMPLATE',
    imageUrl: template?.imageUrl || '',
    prompt: template?.prompt || '',
    style: template?.style || 'realistic',
    logoUrl: template?.logoUrl || '',
    position: template?.position || 'top-right',
  })

  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Validation
  function validateForm(): boolean {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Введите название шаблона'
    }

    if (formData.type === 'IMAGE_TEMPLATE' && !formData.imageUrl) {
      newErrors.imageUrl = 'Загрузите изображение'
    }

    if (formData.type === 'LOGO' && !formData.logoUrl) {
      newErrors.logoUrl = 'Загрузите логотип'
    }

    if (formData.type === 'BRAND_STYLE' && !formData.prompt.trim()) {
      newErrors.prompt = 'Введите базовый промпт для стиля'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // File upload handler
  async function handleFileUpload(
    file: File,
    field: 'imageUrl' | 'logoUrl'
  ) {
    // Validate file
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        [field]: 'Можно загружать только изображения',
      }))
      return
    }

    if (file.size > 20 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        [field]: 'Размер файла не должен превышать 20MB',
      }))
      return
    }

    setIsUploading(true)
    setErrors((prev) => ({ ...prev, [field]: '' }))

    try {
      const formDataUpload = new FormData()
      formDataUpload.append('file', file)

      const response = await fetch('/api/templates/upload', {
        method: 'POST',
        body: formDataUpload,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Ошибка загрузки')
      }

      const data = await response.json()

      setFormData((prev) => ({
        ...prev,
        [field]: data.url,
      }))
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [field]: err instanceof Error ? err.message : 'Ошибка загрузки',
      }))
    } finally {
      setIsUploading(false)
    }
  }

  // Save handler
  async function handleSave() {
    if (!validateForm()) return

    setIsSaving(true)

    try {
      const url = template
        ? `/api/templates/${template.id}`
        : '/api/templates'

      const method = template ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Ошибка сохранения')
      }

      const data = await response.json()
      onSave(data.template)
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        _form: err instanceof Error ? err.message : 'Ошибка сохранения',
      }))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={template ? 'Редактировать шаблон' : 'Создать новый шаблон'}
    >
      <div className="space-y-4">
        {/* Name */}
        <Input
          label="Название"
          value={formData.name}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, name: e.target.value }))
          }
          error={errors.name}
          placeholder="Например: Промо акции"
          required
        />

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Описание
          </label>
          <textarea
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                description: e.target.value,
              }))
            }
            placeholder="Опишите для чего этот шаблон..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            rows={3}
          />
        </div>

        {/* Type Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Тип шаблона *
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() =>
                setFormData((prev) => ({ ...prev, type: 'IMAGE_TEMPLATE' }))
              }
              className={`p-4 border rounded-lg transition-all ${
                formData.type === 'IMAGE_TEMPLATE'
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <div className="text-3xl mb-2">📷</div>
              <div className="text-sm font-medium">Изображение</div>
            </button>

            <button
              type="button"
              onClick={() =>
                setFormData((prev) => ({ ...prev, type: 'LOGO' }))
              }
              className={`p-4 border rounded-lg transition-all ${
                formData.type === 'LOGO'
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <div className="text-3xl mb-2">🏷️</div>
              <div className="text-sm font-medium">Логотип</div>
            </button>

            <button
              type="button"
              onClick={() =>
                setFormData((prev) => ({ ...prev, type: 'BRAND_STYLE' }))
              }
              className={`p-4 border rounded-lg transition-all ${
                formData.type === 'BRAND_STYLE'
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <div className="text-3xl mb-2">🎨</div>
              <div className="text-sm font-medium">Стиль</div>
            </button>
          </div>
        </div>

        {/* Conditional Fields based on Type */}
        {formData.type === 'IMAGE_TEMPLATE' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Изображение *
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFileUpload(file, 'imageUrl')
              }}
              disabled={isUploading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {formData.imageUrl && (
              <img
                src={formData.imageUrl}
                alt="Preview"
                className="mt-2 w-full h-48 object-cover rounded-lg border"
              />
            )}
            {errors.imageUrl && (
              <p className="text-sm text-red-600 mt-1">{errors.imageUrl}</p>
            )}
            {isUploading && (
              <p className="text-sm text-blue-600 mt-1">Загрузка...</p>
            )}
          </div>
        )}

        {formData.type === 'LOGO' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Логотип *
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleFileUpload(file, 'logoUrl')
                }}
                disabled={isUploading}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {formData.logoUrl && (
                <img
                  src={formData.logoUrl}
                  alt="Logo Preview"
                  className="mt-2 w-32 h-32 object-contain bg-gray-100 rounded-lg p-2 border"
                />
              )}
              {errors.logoUrl && (
                <p className="text-sm text-red-600 mt-1">{errors.logoUrl}</p>
              )}
              {isUploading && (
                <p className="text-sm text-blue-600 mt-1">Загрузка...</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Позиция логотипа
              </label>
              <select
                value={formData.position}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    position: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="top-left">Сверху слева</option>
                <option value="top-right">Сверху справа</option>
                <option value="bottom-left">Снизу слева</option>
                <option value="bottom-right">Снизу справа</option>
                <option value="center">По центру</option>
              </select>
            </div>
          </>
        )}

        {formData.type === 'BRAND_STYLE' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Стиль изображения
              </label>
              <select
                value={formData.style}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, style: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                {(Object.keys(IMAGE_STYLES) as ImageStyleType[]).map((key) => {
                  const style = IMAGE_STYLES[key]
                  return (
                    <option key={key} value={key}>
                      {style.emoji} {style.name}
                    </option>
                  )
                })}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Базовый промпт *
              </label>
              <textarea
                value={formData.prompt}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, prompt: e.target.value }))
                }
                placeholder="white background, centered product, professional lighting..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                rows={4}
              />
              {errors.prompt && (
                <p className="text-sm text-red-600 mt-1">{errors.prompt}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Этот промпт будет автоматически добавляться при генерации
                изображений в этом стиле
              </p>
            </div>
          </>
        )}

        {/* Form-level error */}
        {errors._form && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-600">{errors._form}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSaving || isUploading}
            className="flex-1"
          >
            Отмена
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving || isUploading}
            className="flex-1"
          >
            {isSaving
              ? 'Сохранение...'
              : template
                ? 'Обновить'
                : 'Создать'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
