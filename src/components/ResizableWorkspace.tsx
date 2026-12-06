import { Children, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { IconArrowBackUp } from '@tabler/icons-react'
import { ResizeHandle } from './ResizeHandle'

const storageKey = 'fluhook-editor-share'
const defaultShare = 40
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export function ResizableWorkspace({ children }: { children: ReactNode }) {
  const [editorShare, setEditorShare] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(storageKey) ?? defaultShare)
      return Number.isFinite(saved) ? clamp(saved, 30, 65) : defaultShare
    } catch {
      return defaultShare
    }
  })
  const [width, setWidth] = useState(0)
  const workspace = useRef<HTMLDivElement>(null)
  const [editor, preview] = Children.toArray(children)
  const availableWidth = Math.max(1, width - 20)
  const minShare = width > 720 ? Math.max(30, 320 / availableWidth * 100) : 30
  const maxShare = width > 720 ? Math.min(65, 100 - 340 / availableWidth * 100) : 65
  const share = width > 720 ? clamp(editorShare, minShare, maxShare) : editorShare

  useEffect(() => {
    if (!workspace.current) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(workspace.current)
    return () => observer.disconnect()
  }, [])

  const saveShare = (value: number) => {
    try {
      localStorage.setItem(storageKey, String(value))
    } catch {
      // Layout changes still work when local storage is unavailable.
    }
  }

  const resize = (value: number) => setEditorShare(clamp(value, minShare, maxShare))
  const reset = () => {
    setEditorShare(defaultShare)
    saveShare(defaultShare)
  }

  return (
    <section className="workspace-layout" aria-label="Editor e prévia">
      <div className="workspace-layout-tools">
        <label>
          <span>editor</span>
          <input
            type="range"
            aria-label="Largura do editor"
            aria-controls="message-editor message-preview"
            aria-valuetext={`Editor ${Math.round(share)}%, prévia ${Math.round(100 - share)}%`}
            min={Math.ceil(minShare)}
            max={Math.floor(maxShare)}
            value={Math.round(share)}
            onChange={(event) => {
              const value = Number(event.target.value)
              resize(value)
              saveShare(value)
            }}
          />
          <span>prévia</span>
        </label>
        <button type="button" className="icon-button" aria-label="Restaurar divisão dos painéis" title="Restaurar divisão dos painéis" onClick={reset}>
          <IconArrowBackUp size={15} />
        </button>
      </div>
      <div ref={workspace} className="workspace" style={{ '--editor-share': `${share}fr`, '--preview-share': `${100 - share}fr` } as CSSProperties}>
        {editor}
        <ResizeHandle
          className="workspace-resize-handle"
          label="Redimensionar editor e prévia"
          controls="message-editor message-preview"
          value={share}
          min={minShare}
          max={maxShare}
          step={2}
          unitsPerPixel={100 / availableWidth}
          onChange={resize}
          onCommit={saveShare}
          onReset={reset}
        />
        {preview}
      </div>
    </section>
  )
}
