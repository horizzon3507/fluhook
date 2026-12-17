import { useEffect, useRef, useState, type ReactNode } from 'react'
import { IconColorPicker } from '@tabler/icons-react'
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
  const popoverStyle = useFloatingPopover(root, open, 252, 300)

  const selected = normalizeHex(value) || '#6777f2'
  const hsv = useRef(hexToHsv(selected))

  useEffect(() => {
    hsv.current = hexToHsv(selected)
  }, [selected])

  const commit = (patch: Partial<typeof hsv.current>) => {
    hsv.current = { ...hsv.current, ...patch }
    onChange(hsvToHex(hsv.current.h, hsv.current.s, hsv.current.v))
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
    event.currentTarget.setPointerCapture(event.pointerId)
    update(event)
  }

  return (
    <div className={className ? `color-picker ${className}` : 'color-picker'} ref={root}>
      <button type="button" className={triggerClassName ?? 'color-picker-trigger'} onClick={() => setOpen((current) => !current)} aria-expanded={open} aria-label={ariaLabel ?? 'Escolher cor do embed'}>
        {triggerContent ?? (
          <>
            <span className="color-swatch" style={{ backgroundColor: selected }} />
            <span>{value || '#6777f2'}</span>
            <IconColorPicker size={15} />
          </>
        )}
      </button>
      {open ? (
        <div className="color-popover fluxer-color-popover fixed-popover" style={popoverStyle}>
          <div
            ref={surfaceRef}
            className="color-surface"
            style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.current.h} 100% 50%))` }}
            onPointerDown={(event) => drag(event, updateSurface)}
            onPointerMove={(event) => { if (event.buttons) updateSurface(event) }}
          >
            <span className="color-surface-thumb" style={{ left: `${hsv.current.s * 100}%`, top: `${(1 - hsv.current.v) * 100}%` }} />
          </div>
          <div
            ref={hueRef}
            className="color-hue"
            onPointerDown={(event) => drag(event, updateHue)}
            onPointerMove={(event) => { if (event.buttons) updateHue(event) }}
          >
            <span className="color-hue-thumb" style={{ left: `${(hsv.current.h / 360) * 100}%`, backgroundColor: `hsl(${hsv.current.h} 100% 50%)` }} />
          </div>
          <div className="color-hex-row">
            <span className="color-swatch" style={{ backgroundColor: selected }} />
            <TextInput
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder="#6777f2"
              spellCheck={false}
            />
          </div>
          <button type="button" className="color-reset" onClick={() => onChange('#6777f2')}>Redefinir</button>
        </div>
      ) : null}
    </div>
  )
}
