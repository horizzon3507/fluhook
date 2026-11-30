import { useEffect, useRef, useState } from 'react'
import { useT } from '../lib/i18n'
import {
  type Color,
  ColorArea,
  ColorPicker as AriaColorPicker,
  ColorSlider,
  ColorThumb,
  parseColor,
  SliderTrack,
} from 'react-aria-components'

// Fluxer-style color picker popover — same structure as fluxer_app's
// ColorPickerPopover: HSB saturation/brightness area, hue slider,
// circular white-ringed thumbs, reset row.

function Popover({
  color,
  onChange,
  onReset,
  onClose,
}: {
  color: string
  onChange: (hex: string) => void
  onReset: () => void
  onClose: () => void
}) {
  const t = useT()
  const parsed = (() => {
    try {
      return parseColor(color).toFormat('hsb')
    } catch {
      return parseColor('#e8853d').toFormat('hsb')
    }
  })()
  const [pickerColor, setPickerColor] = useState<Color>(parsed)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const path = e.composedPath()
      if (ref.current && !path.includes(ref.current)) onClose()
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', esc)
    // The field rows are wrapped in <label> elements; without this, a click
    // inside the popover bubbles to the label, whose native activation
    // behavior fires a synthetic click on the swatch button and closes us.
    const el = ref.current
    const stopClick = (e: Event) => {
      e.stopPropagation()
      e.preventDefault()
    }
    el?.addEventListener('click', stopClick)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', esc)
      el?.removeEventListener('click', stopClick)
    }
  }, [onClose])

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Colour picker"
      className="absolute z-50 mt-2 w-[16.25rem] rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] p-4 shadow-[0_8px_24px_oklch(10%_.05_280/.5)]"
    >
      <AriaColorPicker
        value={pickerColor}
        onChange={(c) => {
          setPickerColor(c)
          onChange(c.toString('hex'))
        }}
      >
        <div className="flex flex-col gap-3 overflow-visible p-1">
          <ColorArea
            colorSpace="hsb"
            xChannel="saturation"
            yChannel="brightness"
            className="h-40 w-full shrink-0 cursor-crosshair rounded select-none"
          >
            <ColorThumb className="h-[1.125rem] w-[1.125rem] rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.3),inset_0_0_0_1px_rgba(0,0,0,.3)]" />
          </ColorArea>
          <ColorSlider channel="hue" className="w-full">
            <SliderTrack className="h-4 w-full cursor-pointer rounded select-none">
              <ColorThumb
                className="h-[1.125rem] w-[1.125rem] rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.3),inset_0_0_0_1px_rgba(0,0,0,.3)]"
                style={{ top: '50%' }}
              />
            </SliderTrack>
          </ColorSlider>
        </div>
      </AriaColorPicker>
      <button
        type="button"
        onClick={onReset}
        className="mt-2 flex min-h-6 w-full items-center justify-center text-sm text-[var(--color-text-copy)] hover:underline"
      >
        {t('picker.reset')}
      </button>
    </div>
  )
}

export function ColorField({
  color,
  onChange,
}: {
  color: number | undefined
  onChange: (color: number | undefined) => void
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const hex =
    color !== undefined ? `#${color.toString(16).padStart(6, '0')}` : null

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={hex ? t('picker.colour', { hex }) : t('picker.pick')}
        className="flex h-9 items-center gap-2 rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] px-2 transition-colors hover:border-[oklch(60%_.1_277)]"
      >
        <span
          className="h-5 w-5 rounded-full border border-white/25"
          style={{
            backgroundColor: hex ?? 'transparent',
            backgroundImage: hex
              ? undefined
              : 'linear-gradient(45deg, transparent 45%, oklch(60% .19 24) 45%, oklch(60% .19 24) 55%, transparent 55%)',
          }}
        />
        <span className="font-mono text-xs text-[var(--color-text-muted)]">
          {hex ?? 'none'}
        </span>
      </button>
      {open ? (
        <Popover
          color={hex ?? '#e8853d'}
          onChange={(h) => onChange(parseInt(h.slice(1), 16))}
          onReset={() => {
            onChange(undefined)
            setOpen(false)
          }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </div>
  )
}
