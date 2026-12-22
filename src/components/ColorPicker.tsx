import { DEFAULT_EMBED_COLOR } from '../lib/payload'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { IconColorPicker } from '../DuoIcons'
import { useClickOutside } from '../lib/useClickOutside'
import { useFloatingPopover } from '../lib/useFloatingPopover'
import { TextInput } from './Field'

interface ColorPickerProps {
  value: string
  onChange: (value: string) => void
  className?: string
  triggerClassName?: string
  triggerContent?: ReactNode
  ariaLabel?: string
}

const normalizeHex = (value: string) => {
  const clean = value.trim().replace(/^#?/, '#')
  return /^#[0-9a-f]{6}$/i.test(clean) ? clean.toLowerCase() : ''
}

const hexToHsv = (hex: string) => {
  const value = normalizeHex(hex).slice(1)
  const r = parseInt(value.slice(0, 2), 16) / 255
  const g = parseInt(value.slice(2, 4), 16) / 255
  const b = parseInt(value.slice(4, 6), 16) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  let h = 0
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6
    else if (max === g) h = (b - r) / delta + 2
    else h = (r - g) / delta + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max ? delta / max : 0, v: max }
}

const hsvToHex = (h: number, s: number, v: number) => {
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return `#${[r, g, b].map((channel) => Math.round((channel + m) * 255).toString(16).padStart(2, '0')).join('')}`
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export function ColorPicker({ value, onChange, className, triggerClassName, triggerContent, ariaLabel }: ColorPickerProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const hueRef = useRef<HTMLDivElement>(null)
  useClickOutside(root, open, () => setOpen(false))
  const popup = useRef<HTMLDivElement>(null)
  const grip = useRef({ x: 0, y: 0 })
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null)
  const popoverStyle = useFloatingPopover(root, open && !position && Boolean(triggerClassName), 218, 198)

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null)
      return
    }
    if ((!position && !triggerClassName) || !popup.current) return
    const panel = popup.current
    if (panel.showPopover && !panel.matches(':popover-open')) panel.showPopover()
  }, [open, position, triggerClassName])

  const movePanel = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    setPosition({ left: event.clientX - grip.current.x, top: event.clientY - grip.current.y })
  }

  const selected = normalizeHex(value) || DEFAULT_EMBED_COLOR
  const [draft, setDraft] = useState(() => hexToHsv(selected))
  const hsv = hsvToHex(draft.h, draft.s, draft.v) === selected ? draft : hexToHsv(selected)

  const commit = (patch: Partial<typeof hsv>) => {
    const next = { ...hsv, ...patch }
    setDraft(next)
    onChange(hsvToHex(next.h, next.s, next.v))
  }

  const updateSurface = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = surfaceRef.current?.getBoundingClientRect()
    if (!rect) return
    commit({
      s: clamp01((event.clientX - rect.left) / rect.width),
      v: 1 - clamp01((event.clientY - rect.top) / rect.height),
    })
  }

  const updateHue = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = hueRef.current?.getBoundingClientRect()
    if (!rect) return
    commit({ h: clamp01((event.clientX - rect.left) / rect.width) * 360 })
  }

  const drag = (event: React.PointerEvent<HTMLDivElement>, update: (event: React.PointerEvent<HTMLDivElement>) => void) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    update(event)
  }

  return (
    <div className={className ? `color-picker ${className}` : 'color-picker'} ref={root}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          event.preventDefault()
          setOpen(false)
          event.currentTarget.querySelector('button')?.focus()
        }
      }}>
      <button type="button" className={triggerClassName ?? 'color-picker-trigger'} onClick={() => setOpen((current) => !current)} aria-haspopup="dialog" aria-expanded={open} aria-label={ariaLabel ?? `Escolher cor do embed ${value || DEFAULT_EMBED_COLOR}`}>
        {triggerContent ?? (
          <>
            <span className="color-swatch" style={{ backgroundColor: selected }} />
            <span>{value || DEFAULT_EMBED_COLOR}</span>
            <IconColorPicker size={17} />
          </>
        )}
      </button>
      {open ? (
        <div ref={popup} role="dialog" aria-label="Cor do embed" popover={position || triggerClassName ? 'manual' : undefined}
          className="color-popover fluxer-color-popover fixed-popover"
          style={position ? {
            position: 'fixed', inset: 'auto', margin: 0, width: 'min(218px, 100vw - 16px)',
            maxHeight: 'calc(100dvh - 16px)', zIndex: 90,
            left: `clamp(8px, ${position.left}px, 100vw - 226px)`,
            top: `clamp(8px, ${position.top}px, 100dvh - 206px)`,
          } : popoverStyle}>
          <div className="color-grip" title="Arrastar seletor de cor"
            onPointerDown={event => {
              event.preventDefault()
              const rect = popup.current!.getBoundingClientRect()
              grip.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={movePanel}
          />
          <div
            ref={surfaceRef}
            className="color-surface"
            style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }}
            onPointerDown={(event) => drag(event, updateSurface)}
            onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) updateSurface(event) }}
          >
            <span className="color-surface-thumb" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }} />
          </div>
          <div
            ref={hueRef}
            className="color-hue"
            onPointerDown={(event) => drag(event, updateHue)}
            onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) updateHue(event) }}
          >
            <span className="color-hue-thumb" style={{ left: `${(hsv.h / 360) * 100}%`, backgroundColor: `hsl(${hsv.h} 100% 50%)` }} />
          </div>
          <div className="color-hex-row">
            <span className="color-swatch" style={{ backgroundColor: selected }} />
            <TextInput
              aria-label="Cor hexadecimal"
              aria-invalid={Boolean(value && !normalizeHex(value))}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder={DEFAULT_EMBED_COLOR}
              spellCheck={false}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}
