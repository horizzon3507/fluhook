import { useState } from 'react'

const editorThemeKey = 'fluhook.editorTheme'

function initialEditorTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(editorThemeKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage may be unavailable in private browsing.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useEditorTheme() {
  const [editorTheme, setEditorTheme] = useState(initialEditorTheme)
  const toggleEditorTheme = () => {
    const next = editorTheme === 'dark' ? 'light' : 'dark'
    setEditorTheme(next)
    try {
      localStorage.setItem(editorThemeKey, next)
    } catch {
      // Keep the selection for this session.
    }
  }
  return { editorTheme, toggleEditorTheme }
}

export function ThemeButton({ editorTheme, toggleEditorTheme }: ReturnType<typeof useEditorTheme>) {
  return (
    <button type="button" className="small-button editor-theme" onClick={toggleEditorTheme}
      aria-label="Modo escuro do editor" aria-pressed={editorTheme === 'dark'}
      title={editorTheme === 'dark' ? 'Usar modo claro' : 'Usar modo escuro'}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {editorTheme === 'dark' ? (
          <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" /></>
        ) : (
          <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
        )}
      </svg>
    </button>
  )
}
