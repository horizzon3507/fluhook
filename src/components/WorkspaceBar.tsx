import { useRef, useState } from 'react'
import { useT } from '../lib/i18n'
import { exportAllJson, importAllJson } from '../lib/storage'
import type { Workspace } from '../lib/types'

export function WorkspaceBar({
  workspaces,
  activeId,
  feedback,
  onSelect,
  onCreate,
  onRename,
  onDelete,
  onImport,
}: {
  workspaces: Workspace[]
  activeId: string
  feedback: (text: string, kind: 'success' | 'error') => void
  onSelect: (id: string) => void
  onCreate: () => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
  onImport: (workspaces: Workspace[]) => void
}) {
  const t = useT()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  const exportAll = () => {
    const blob = new Blob([exportAllJson(workspaces)], {
      type: 'application/json',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'fluhook.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importAll = async (file: File) => {
    const text = await file.text()
    const imported = importAllJson(text)
    if (imported) {
      onImport(imported)
      feedback(t('workspace.imported'), 'success')
    } else {
      feedback(t('workspace.importFailed'), 'error')
    }
  }

  const commitRename = () => {
    if (editingId) onRename(editingId, editName.trim())
    setEditingId(null)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 pb-5 pt-5">
        <img src="/favicon.svg" alt="" className="h-7 w-7" />
        <span className="text-[15px] font-bold tracking-tight text-[var(--color-text-strong)]">
          fluhook
        </span>
      </div>

      <nav aria-label={t('workspace.new')} className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {workspaces.map((w) => {
          const active = w.id === activeId
          const name = w.name || t('workspace.untitled')
          if (editingId === w.id) {
            return (
              <input
                key={w.id}
                autoFocus
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename()
                  if (e.key === 'Escape') setEditingId(null)
                }}
                aria-label={t('workspace.rename')}
                className="flux-field w-full px-2.5 py-1.5 text-[var(--text-meta)]"
              />
            )
          }
          return (
            <div key={w.id} className="group relative flex items-center">
              <span
                className={`absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[var(--color-accent-face)] transition-all duration-200 ${
                  active ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-50 group-hover:opacity-60'
                }`}
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onSelect(w.id)}
                onDoubleClick={() => {
                  setEditingId(w.id)
                  setEditName(w.name)
                }}
                title={name}
                className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-[var(--radius-xs)] px-2.5 py-2 text-left text-[var(--text-meta)] transition-colors duration-150 ${
                  active
                    ? 'bg-[var(--color-surface-2)] text-[var(--color-text-strong)]'
                    : 'text-[var(--color-text-muted)] hover:bg-[oklch(100%_0_0/.04)] hover:text-[var(--color-text-copy)]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
                    active
                      ? 'bg-[var(--color-accent-face)] text-[var(--color-accent-on)]'
                      : 'bg-[oklch(100%_0_0/.06)] text-[var(--color-text-faint)]'
                  }`}
                  aria-hidden="true"
                >
                  {(w.name || '?').slice(0, 1).toUpperCase()}
                </span>
                <span className="truncate">{name}</span>
              </button>
              {active ? (
                <span className="absolute right-1.5 flex items-center opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  <button
                    type="button"
                    aria-label={t('workspace.rename')}
                    title={t('workspace.rename')}
                    onClick={() => {
                      setEditingId(w.id)
                      setEditName(w.name)
                    }}
                    className="rounded p-1 text-[var(--color-text-faint)] hover:text-[var(--color-text-strong)]"
                  >
                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor" aria-hidden="true">
                      <path d="M11.7 1.3a1 1 0 0 1 1.4 0l1.6 1.6a1 1 0 0 1 0 1.4l-8.3 8.3-3.4 1.2a.5.5 0 0 1-.62-.62l1.2-3.4 8.1-8.5Zm1.6 2.2-1-1-7.6 7.9-.6 1.7 1.7-.6 7.5-8Z" />
                    </svg>
                  </button>
                  {workspaces.length > 1 ? (
                    <button
                      type="button"
                      aria-label={t('workspace.delete')}
                      title={t('workspace.delete')}
                      onClick={() => onDelete(w.id)}
                      className="rounded p-1 text-[var(--color-text-faint)] hover:text-[var(--color-danger-text)]"
                    >
                      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor" aria-hidden="true">
                        <path d="M8 6.6 4.7 3.3 3.3 4.7 6.6 8l-3.3 3.3 1.4 1.4L8 9.4l3.3 3.3 1.4-1.4L9.4 8l3.3-3.3-1.4-1.4L8 6.6Z" />
                      </svg>
                    </button>
                  ) : null}
                </span>
              ) : null}
            </div>
          )
        })}
        <button
          type="button"
          onClick={onCreate}
          title={t('workspace.new')}
          className="flex w-full items-center gap-2.5 rounded-[var(--radius-xs)] px-2.5 py-2 text-[var(--text-meta)] text-[var(--color-text-faint)] transition-colors duration-150 hover:bg-[oklch(100%_0_0/.04)] hover:text-[var(--color-text-copy)]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-dashed border-[var(--color-border-strong)] text-sm" aria-hidden="true">
            +
          </span>
          {t('workspace.new')}
        </button>
      </nav>

      <div className="space-y-1 border-t border-[var(--color-border-subtle)] p-3">
        <button
          type="button"
          onClick={exportAll}
          className="flex w-full items-center gap-2.5 rounded-[var(--radius-xs)] px-2.5 py-1.5 text-[var(--text-micro)] font-medium text-[var(--color-text-faint)] transition-colors duration-150 hover:bg-[oklch(100%_0_0/.04)] hover:text-[var(--color-text-copy)]"
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
            <path d="M8 2v8m0 0 3-3M8 10 5 7M3 13h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t('workspace.exportAll')}
        </button>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="flex w-full items-center gap-2.5 rounded-[var(--radius-xs)] px-2.5 py-1.5 text-[var(--text-micro)] font-medium text-[var(--color-text-faint)] transition-colors duration-150 hover:bg-[oklch(100%_0_0/.04)] hover:text-[var(--color-text-copy)]"
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
            <path d="M8 10V2m0 0L5 5m3-3 3 3M3 13h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t('workspace.importAll')}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void importAll(file)
            e.target.value = ''
          }}
        />
      </div>
    </div>
  )
}
