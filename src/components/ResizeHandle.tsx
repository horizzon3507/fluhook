import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'

interface ResizeHandleProps {
  className: string
  label: string
  controls: string
  value: number
  min: number
  max: number
  step: number
  unitsPerPixel?: number
  style?: CSSProperties
  onChange: (value: number) => void
  onCommit: (value: number) => void
  onReset: () => void
}

export function ResizeHandle({ className, label, controls, value, min, max, step, unitsPerPixel = 1, style, onChange, onCommit, onReset }: ResizeHandleProps) {
  const drag = useRef<{ x: number; value: number; current: number } | null>(null)
  const [dragging, setDragging] = useState(false)
  const clamp = (next: number) => Math.max(min, Math.min(max, next))

  useEffect(() => {
    if (!dragging) return
    document.body.classList.add('layout-resizing')
    return () => document.body.classList.remove('layout-resizing')
  }, [dragging])

  const finish = () => {
    if (!drag.current) return
    if (drag.current.current !== drag.current.value) onCommit(drag.current.current)
    drag.current = null
    setDragging(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number
    if (event.key === 'ArrowLeft') next = value - step
    else if (event.key === 'ArrowRight') next = value + step
    else if (event.key === 'Home') next = min
    else if (event.key === 'End') next = max
    else if (event.key === 'Enter') {
      event.preventDefault()
      onReset()
      return
    }
    else return
    event.preventDefault()
    onChange(clamp(next))
    onCommit(clamp(next))
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-controls={controls}
      aria-orientation="vertical"
      aria-valuemin={Math.round(min)}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(value)}
      className={`resize-handle ${className}${dragging ? ' is-resizing' : ''}`}
      style={style}
      title="Arraste ou use as setas para ajustar. Enter ou clique duplo restaura."
      onKeyDown={onKeyDown}
      onDoubleClick={onReset}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        event.preventDefault()
        event.currentTarget.focus()
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { x: event.clientX, value, current: value }
        setDragging(true)
      }}
      onPointerMove={(event) => {
        if (!drag.current) return
        const next = clamp(drag.current.value + (event.clientX - drag.current.x) * unitsPerPixel)
        drag.current.current = next
        onChange(next)
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
    />
  )
}
