'use client'

import { Button } from '@/components/ui/Button'
import { Template } from '@/types'
import { formatDate } from '@/lib/utils'

interface TemplateCardProps {
  template: Template
  onSelect: () => void
  onDelete: () => void
  onEdit: () => void
}

export function TemplateCard({ template, onSelect, onDelete, onEdit }: TemplateCardProps) {
  // Get type badge info
  const getTypeBadge = () => {
    switch (template.type) {
      case 'IMAGE_TEMPLATE':
        return { emoji: '📷', text: 'Изображение' }
      case 'LOGO':
        return { emoji: '🏷️', text: 'Логотип' }
      case 'BRAND_STYLE':
        return { emoji: '🎨', text: 'Стиль' }
      default:
        return { emoji: '📦', text: 'Шаблон' }
    }
  }

  // Get preview icon for template without image
  const getPreviewIcon = () => {
    switch (template.type) {
      case 'IMAGE_TEMPLATE':
        return '🖼️'
      case 'LOGO':
        return '🏷️'
      case 'BRAND_STYLE':
        return '🎨'
      default:
        return '📦'
    }
  }

  const badge = getTypeBadge()
  const hasImage = template.imageUrl || template.logoUrl

  return (
    <div className="template-card border rounded-lg overflow-hidden hover:shadow-lg transition-shadow bg-white">
      {/* Preview Section */}
      <div className="relative h-48 bg-gray-100">
        {hasImage ? (
          <img
            src={template.imageUrl || template.logoUrl || ''}
            alt={template.name}
            className={`w-full h-full ${
              template.type === 'LOGO' ? 'object-contain p-4' : 'object-cover'
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-6xl">{getPreviewIcon()}</span>
          </div>
        )}

        {/* Type Badge */}
        <div className="absolute top-2 right-2">
          <span className="px-2 py-1 bg-white/90 backdrop-blur text-xs font-medium rounded">
            {badge.emoji} {badge.text}
          </span>
        </div>
      </div>

      {/* Info Section */}
      <div className="p-4">
        <h4 className="font-semibold text-gray-900 mb-1 line-clamp-1">
          {template.name}
        </h4>
        {template.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {template.description}
          </p>
        )}

        {/* Metadata */}
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-3 flex-wrap">
          <span className="flex items-center gap-1">
            🕐 {formatDate(new Date(template.createdAt))}
          </span>
          {template.type === 'BRAND_STYLE' && template.style && (
            <span className="flex items-center gap-1">
              • 🎨 {template.style}
            </span>
          )}
          {template.type === 'LOGO' && template.position && (
            <span className="flex items-center gap-1">
              • 📍 {formatPosition(template.position)}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button onClick={onSelect} className="flex-1" size="sm">
            Использовать
          </Button>
          <Button
            onClick={onEdit}
            variant="outline"
            size="sm"
            className="px-3"
          >
            ✏️
          </Button>
          <Button
            onClick={onDelete}
            variant="ghost"
            size="sm"
            className="px-3 text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            🗑️
          </Button>
        </div>
      </div>
    </div>
  )
}

// Helper to format position
function formatPosition(position: string): string {
  const positions: Record<string, string> = {
    'top-left': 'Сверху слева',
    'top-right': 'Сверху справа',
    'bottom-left': 'Снизу слева',
    'bottom-right': 'Снизу справа',
    center: 'По центру',
  }
  return positions[position] || position
}
