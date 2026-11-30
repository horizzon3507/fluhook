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
        className="flex items-center gap-2 rounded-full border border-white/[.09] bg-[#1a1713]/80 px-3.5 py-2 text-[var(--text-meta)] font-medium text-white/80 backdrop-blur-md transition-colors duration-150 hover:border-white/[.18] hover:text-white"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-[#fb923c]" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M1.5 8h13M8 1.5c1.8 1.7 2.7 4 2.7 6.5S9.8 12.8 8 14.5c-1.8-1.7-2.7-4-2.7-6.5S6.2 3.2 8 1.5Z" stroke="currentColor" strokeWidth="1.3" />
        </svg>
        {current?.label}
        <svg
          viewBox="0 0 10 10"
          className={`h-2 w-2 text-white/50 transition-transform duration-200 ease-out ${open ? 'rotate-180' : ''}`}
          fill="none"
          aria-hidden="true"
        >
          <path d="m1.5 3.5 3.5 3 3.5-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <div
          role="listbox"
          aria-label="Language"
          style={{ transformOrigin: 'top right', animation: 'langMenuIn .18s cubic-bezier(.2,.9,.25,1) both' }}
          className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-[var(--radius-s)] border border-white/[.09] bg-[#1a1713]/95 py-1.5 backdrop-blur-xl shadow-[0_16px_40px_-8px_rgb(0_0_0/.6)]"
        >
          {LANGUAGES.map((l, i) => (
            <button
              key={l.code}
              type="button"
              role="option"
              aria-selected={l.code === lang}
              onClick={() => {
                setLang(l.code)
                setOpen(false)
              }}
              style={{ animation: `langItemIn .22s cubic-bezier(.2,.9,.25,1) ${20 + i * 25}ms both` }}
              className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[var(--text-meta)] transition-colors duration-100 ${
                l.code === lang ? 'font-medium text-white' : 'text-white/65'
              } hover:bg-white/[.05] hover:text-white`}
            >
              {l.label}
              {l.code === lang ? (
                <svg viewBox="0 0 12 12" className="h-3 w-3 text-[#fb923c]" fill="none" aria-hidden="true">
                  <path d="M2 6.2 4.8 9 10 3.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
      <style>{`
        @keyframes langMenuIn { from { opacity: 0; transform: scale(.96) translateY(-4px) } to { opacity: 1; transform: none } }
        @keyframes langItemIn { from { opacity: 0; transform: translateY(3px) } to { opacity: 1; transform: none } }
        @media (prefers-reduced-motion: reduce) {
          [style*="langMenuIn"], [style*="langItemIn"] { animation: none !important }
        }
      `}</style>
    </div>
  )
}
