import { useEffect, useRef, useState } from 'react'
import { LANGUAGES, useI18n } from '../lib/i18n'

export function LanguagePicker() {
  const { lang, setLang } = useI18n()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !e.composedPath().includes(ref.current)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  const current = LANGUAGES.find((l) => l.code === lang)

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Language"
        className="r3d r3d-quiet flex items-center gap-1.5 rounded-[var(--radius-xs)] px-2.5 py-1.5 text-[var(--text-micro)] font-medium text-white/85 select-none"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M1.5 8h13M8 1.5c1.8 1.7 2.7 4 2.7 6.5S9.8 12.8 8 14.5c-1.8-1.7-2.7-4-2.7-6.5S6.2 3.2 8 1.5Z" stroke="currentColor" strokeWidth="1.3" />
        </svg>
        {current?.label}
        <svg viewBox="0 0 10 10" className={`h-2 w-2 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" aria-hidden="true">
          <path d="m1.5 3.5 3.5 3 3.5-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <div
          role="listbox"
          aria-label="Language"
          className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] py-1 shadow-[0_8px_24px_oklch(10%_.05_280/.5)]"
        >
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              role="option"
              aria-selected={l.code === lang}
              onClick={() => {
                setLang(l.code)
                setOpen(false)
              }}
              className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-[var(--text-meta)] transition-colors ${
                l.code === lang
                  ? 'font-semibold text-[var(--color-text-strong)]'
                  : 'text-[var(--color-text-copy)]'
              } hover:bg-[var(--color-surface-2)]`}
            >
              {l.label}
              {l.code === lang ? (
                <svg viewBox="0 0 12 12" className="h-3 w-3 text-[var(--color-text-accent)]" fill="none" aria-hidden="true">
                  <path d="M2 6.2 4.8 9 10 3.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
