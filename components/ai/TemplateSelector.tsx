'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { Template, TemplateType } from '@/types'
import { TemplateCard } from './TemplateCard'
import { CreateTemplateModal } from './CreateTemplateModal'

interface TemplateSelectorProps {
  onSelectTemplate: (template: Template) => void
  onClose: () => void
  currentTemplateType?: TemplateType
}

export function TemplateSelector({
  onSelectTemplate,
  onClose,
  currentTemplateType,
}: TemplateSelectorProps) {
  const [templates, setTemplates] = useState<Template[]>([])
  const [filteredType, setFilteredType] = useState<TemplateType | 'ALL'>(
    currentTemplateType || 'ALL'
  )
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)

  // Fetch templates on mount and filter change
  useEffect(() => {
    fetchTemplates()
  }, [filteredType])

  async function fetchTemplates() {
    setIsLoading(true)
    setError(null)

    try {
      const url =
        filteredType && filteredType !== 'ALL'
          ? `/api/templates?type=${filteredType}`
          : '/api/templates'

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error('Не удалось загрузить шаблоны')
      }

      const data = await response.json()
      setTemplates(data.templates || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Произошла ошибка')
      console.error('Template fetch error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleDeleteTemplate(templateId: string) {
    if (!confirm('Удалить этот шаблон?')) return

    try {
      const response = await fetch(`/api/templates/${templateId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Не удалось удалить шаблон')
      }

      // Update list after deletion
      setTemplates((prev) => prev.filter((t) => t.id !== templateId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления')
    }
  }

  function handleEditTemplate(template: Template) {
    setSelectedTemplate(template)
    setShowCreateModal(true)
  }

  function handleCreateNew() {
    setSelectedTemplate(null)
    setShowCreateModal(true)
  }

  function handleSaveTemplate(newTemplate: Template) {
    // Add or update in list
    if (selectedTemplate) {
      setTemplates((prev) =>
        prev.map((t) => (t.id === newTemplate.id ? newTemplate : t))
      )
    } else {
      setTemplates((prev) => [newTemplate, ...prev])
    }
    setShowCreateModal(false)
    setSelectedTemplate(null)
  }

  return (
    <div className="template-selector">
      {/* Header with filters */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={filteredType === 'ALL' ? 'default' : 'outline'}
            onClick={() => setFilteredType('ALL')}
            size="sm"
          >
            Все
          </Button>
          <Button
            variant={filteredType === 'IMAGE_TEMPLATE' ? 'default' : 'outline'}
            onClick={() => setFilteredType('IMAGE_TEMPLATE')}
            size="sm"
          >
            📷 Изображения
          </Button>
          <Button
            variant={filteredType === 'LOGO' ? 'default' : 'outline'}
            onClick={() => setFilteredType('LOGO')}
            size="sm"
          >
            🏷️ Логотипы
          </Button>
          <Button
            variant={filteredType === 'BRAND_STYLE' ? 'default' : 'outline'}
            onClick={() => setFilteredType('BRAND_STYLE')}
            size="sm"
          >
            🎨 Стили
          </Button>
        </div>

        <Button onClick={handleCreateNew} size="sm">
          ➕ Создать
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
          <span className="ml-3 text-gray-600">Загрузка шаблонов...</span>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">❌ {error}</p>
          <Button
            variant="outline"
            onClick={() => fetchTemplates()}
            className="mt-2"
            size="sm"
          >
            Попробовать снова
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && templates.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Нет шаблонов
          </h3>
          <p className="text-gray-600 mb-4">
            Создайте первый шаблон для быстрого создания постов
          </p>
          <Button onClick={handleCreateNew}>➕ Создать первый шаблон</Button>
        </div>
      )}

      {/* Template Grid */}
      {!isLoading && !error && templates.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-2">
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={() => onSelectTemplate(template)}
              onDelete={() => handleDeleteTemplate(template.id)}
              onEdit={() => handleEditTemplate(template)}
            />
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <CreateTemplateModal
          template={selectedTemplate}
          onClose={() => {
            setShowCreateModal(false)
            setSelectedTemplate(null)
          }}
          onSave={handleSaveTemplate}
        />
      )}
    </div>
  )
}
