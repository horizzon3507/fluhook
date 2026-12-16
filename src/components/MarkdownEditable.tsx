import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { renderMarkdown } from '../lib/markdown'

interface MarkdownEditableProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  ariaLabel: string
  className: string
  rows?: number
}

export function MarkdownEditable({ value, onChange, placeholder, ariaLabel, className, rows = 3 }: MarkdownEditableProps) {
  const [editing, setEditing] = useState(false)
  const textarea = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!editing) return
    textarea.current?.focus()
    textarea.current?.setSelectionRange(textarea.current.value.length, textarea.current.value.length)
  }, [editing])

  if (editing || !value.trim()) {
    return (
      <textarea
        ref={textarea}
        className={className}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        rows={rows}
      />
    )
  }

  const startEditing = () => setEditing(true)
  const fromInteractiveElement = (target: EventTarget) =>
    target instanceof Element && Boolean(target.closest('a, button'))
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    if (fromInteractiveElement(event.target)) return
    event.preventDefault()
    startEditing()
  }

  return (
    <div
      className={`${className} markdown-editable-preview`}
      role="textbox"
      tabIndex={0}
      aria-label={ariaLabel}
      onClick={(event) => {
        if (!fromInteractiveElement(event.target)) startEditing()
      }}
      onKeyDown={onKeyDown}
      data-empty={value.trim() ? undefined : 'true'}
    >
      {renderMarkdown(value)}
    </div>
  )
}
