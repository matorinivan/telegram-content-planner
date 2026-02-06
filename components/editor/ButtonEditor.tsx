'use client'

import { useState } from 'react'
import { InlineButton } from '@/types'

interface ButtonEditorProps {
  buttons: InlineButton[][]
  onChange: (buttons: InlineButton[][]) => void
}

const Plus = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19"/>
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)

const Trash = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
  </svg>
)

const GripVertical = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="9" cy="5" r="1" fill="currentColor"/>
    <circle cx="9" cy="12" r="1" fill="currentColor"/>
    <circle cx="9" cy="19" r="1" fill="currentColor"/>
    <circle cx="15" cy="5" r="1" fill="currentColor"/>
    <circle cx="15" cy="12" r="1" fill="currentColor"/>
    <circle cx="15" cy="19" r="1" fill="currentColor"/>
  </svg>
)

export function ButtonEditor({ buttons, onChange }: ButtonEditorProps) {
  const [editingRow, setEditingRow] = useState<number | null>(null)
  const [editingCol, setEditingCol] = useState<number | null>(null)
  const [buttonText, setButtonText] = useState('')
  const [buttonUrl, setButtonUrl] = useState('')

  const handleAddRow = () => {
    onChange([...buttons, []])
  }

  const handleAddButton = (rowIndex: number) => {
    setEditingRow(rowIndex)
    setEditingCol(buttons[rowIndex].length)
    setButtonText('')
    setButtonUrl('')
  }

  const handleSaveButton = () => {
    if (editingRow === null || editingCol === null || !buttonText || !buttonUrl) return

    const newButtons = [...buttons]
    const newButton: InlineButton = { text: buttonText, url: buttonUrl }

    if (editingCol >= newButtons[editingRow].length) {
      // Add new button
      newButtons[editingRow] = [...newButtons[editingRow], newButton]
    } else {
      // Edit existing button
      newButtons[editingRow][editingCol] = newButton
    }

    onChange(newButtons)
    setEditingRow(null)
    setEditingCol(null)
    setButtonText('')
    setButtonUrl('')
  }

  const handleEditButton = (rowIndex: number, colIndex: number) => {
    const button = buttons[rowIndex][colIndex]
    setEditingRow(rowIndex)
    setEditingCol(colIndex)
    setButtonText(button.text)
    setButtonUrl(button.url || '')
  }

  const handleDeleteButton = (rowIndex: number, colIndex: number) => {
    const newButtons = [...buttons]
    newButtons[rowIndex].splice(colIndex, 1)

    // Remove empty rows
    const filteredButtons = newButtons.filter(row => row.length > 0)
    onChange(filteredButtons)
  }

  const handleDeleteRow = (rowIndex: number) => {
    const newButtons = buttons.filter((_, index) => index !== rowIndex)
    onChange(newButtons)
  }

  const handleCancel = () => {
    setEditingRow(null)
    setEditingCol(null)
    setButtonText('')
    setButtonUrl('')
  }

  return (
    <div className="space-y-[12px]">
      <div className="flex items-center justify-between">
        <label className="block text-[15px] font-medium text-[#000000]">
          Inline-кнопки
        </label>
        <button
          type="button"
          onClick={handleAddRow}
          className="flex items-center gap-[6px] px-[12px] py-[8px] text-[14px] bg-[#FAFAFA] hover:bg-[#F0F0F0] rounded-[10px] transition-colors active:scale-[0.98]"
        >
          <Plus className="w-[16px] h-[16px]" />
          Добавить ряд
        </button>
      </div>

      {/* Button Rows - Telegram style */}
      {buttons.map((row, rowIndex) => (
        <div key={rowIndex} className="space-y-[8px]">
          <div className="flex items-center gap-[8px]">
            <GripVertical className="w-[16px] h-[16px] text-[#8E8E93] flex-shrink-0" />
            <div className="flex-1 flex flex-wrap gap-[8px]">
              {row.map((button, colIndex) => (
                <div
                  key={colIndex}
                  onClick={() => handleEditButton(rowIndex, colIndex)}
                  className="group relative px-[16px] py-[10px] bg-white text-[#0088CC] border border-[#0088CC]/20 rounded-[10px] hover:bg-[#F0F8FF] transition-colors text-[14px] font-medium active:scale-[0.98] cursor-pointer"
                >
                  {button.text}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteButton(rowIndex, colIndex)
                    }}
                    className="absolute -top-[8px] -right-[8px] p-[6px] bg-[#EF5350] text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-[0_2px_4px_rgba(0,0,0,0.15)]"
                  >
                    <svg className="w-[12px] h-[12px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => handleAddButton(rowIndex)}
                className="px-[16px] py-[10px] border-2 border-dashed border-[#E5E5EA] rounded-[10px] hover:border-[#0088CC]/30 hover:bg-[#F0F8FF] transition-colors text-[14px] text-[#8E8E93] active:scale-[0.98]"
              >
                + Кнопка
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleDeleteRow(rowIndex)}
              className="p-[8px] text-[#EF5350] hover:bg-[#FFEBEE] rounded-[10px] transition-colors flex-shrink-0 active:scale-[0.98]"
              title="Удалить ряд"
            >
              <Trash className="w-[16px] h-[16px]" />
            </button>
          </div>
        </div>
      ))}

      {/* Edit Modal - Telegram style */}
      {editingRow !== null && editingCol !== null && (
        <div className="p-[16px] bg-[#FAFAFA] border border-[#E5E5EA] rounded-[12px] space-y-[12px]">
          <h4 className="font-medium text-[15px] text-[#000000]">
            {editingCol >= buttons[editingRow].length ? 'Новая кнопка' : 'Редактировать кнопку'}
          </h4>
          <div>
            <label className="block text-[15px] font-medium mb-[8px] text-[#000000]">Текст кнопки</label>
            <input
              type="text"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              placeholder="Открыть сайт"
              className="w-full h-[44px] px-[16px] py-[12px] border border-[#E5E5EA] rounded-[10px] bg-white text-[15px] text-[#000000] placeholder:text-[#8E8E93] focus:outline-none focus:border-[#0088CC] focus:ring-2 focus:ring-[#0088CC]/20 transition-all duration-200"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-[15px] font-medium mb-[8px] text-[#000000]">URL</label>
            <input
              type="url"
              value={buttonUrl}
              onChange={(e) => setButtonUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full h-[44px] px-[16px] py-[12px] border border-[#E5E5EA] rounded-[10px] bg-white text-[15px] text-[#000000] placeholder:text-[#8E8E93] focus:outline-none focus:border-[#0088CC] focus:ring-2 focus:ring-[#0088CC]/20 transition-all duration-200"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveButton()
                if (e.key === 'Escape') handleCancel()
              }}
            />
          </div>
          <div className="flex gap-[8px] justify-end">
            <button
              type="button"
              onClick={handleCancel}
              className="px-[16px] py-[10px] text-[15px] text-[#000000] rounded-[10px] hover:bg-[#F0F0F0] transition-colors active:scale-[0.98]"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={handleSaveButton}
              disabled={!buttonText || !buttonUrl}
              className="px-[16px] py-[10px] text-[15px] bg-[#0088CC] text-white rounded-[10px] hover:bg-[#0077B5] transition-colors disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
            >
              Сохранить
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
