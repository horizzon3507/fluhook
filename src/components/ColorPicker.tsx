import { useRef, useState } from 'react'
import { Pipette } from 'lucide-react'
import { useClickOutside } from '../lib/useClickOutside'
import { TextInput } from './Field'

const palette = [
  '#6777f2', '#535aeb', '#4641d9', '#8b5cf6',
  '#3ba55c', '#2ecc71', '#f0b232', '#ed4245',
  '#eb459e', '#00a8fc', '#1abc9c', '#95a5a6',
]

interface ColorPickerProps {
  value: string
  onChange: (value: string) => void
}

const normalizeHex = (value: string) => {
  const clean = value.trim().replace(/^#?/, '#')
  return /^#[0-9a-f]{6}$/i.test(clean) ? clean.toLowerCase() : ''
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useClickOutside(root, open, () => setOpen(false))

  const selected = normalizeHex(value) || '#6777f2'

  const choose = (next: string) => {
    onChange(next)
    setOpen(false)
  }

  return (
    <div className="color-picker" ref={root}>
      <button type="button" className="color-picker-trigger" onClick={() => setOpen((current) => !current)} aria-expanded={open} aria-label="Escolher cor do embed">
        <span className="color-swatch" style={{ backgroundColor: selected }} />
        <span>{value || '#6777f2'}</span>
        <Pipette size={15} />
      </button>
      {open ? (
        <div className="color-popover">
          <div className="color-grid">
            {palette.map((color) => (
              <button
                type="button"
                key={color}
                className={color === normalizeHex(value) ? 'color-option selected' : 'color-option'}
                style={{ backgroundColor: color }}
                onClick={() => choose(color)}
                aria-label={`Usar cor ${color}`}
              />
            ))}
          </div>
          <TextInput
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="#6777f2"
            spellCheck={false}
          />
        </div>
      ) : null}
    </div>
  )
}
