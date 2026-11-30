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
    <div className="ledge-card mt-8 flex flex-wrap items-center gap-2 px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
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
                className="flux-field w-36 px-2 py-1 text-[var(--text-micro)]"
              />
            )
          }
          return (
            <span
              key={w.id}
              className={`group inline-flex items-center overflow-hidden rounded-full text-[var(--text-micro)] font-medium transition-colors ${
                active
                  ? 'bg-[var(--color-accent-face)] text-[var(--color-accent-on)]'
                  : 'bg-[var(--color-surface-2)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2-hover)]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(w.id)}
                onDoubleClick={() => {
                  setEditingId(w.id)
                  setEditName(w.name)
                }}
                className="max-w-40 truncate px-3 py-1.5"
                title={name}
              >
                {name}
              </button>
              {active ? (
                <>
                  <button
                    type="button"
                    aria-label={t('workspace.rename')}
                    title={t('workspace.rename')}
                    onClick={() => {
                      setEditingId(w.id)
                      setEditName(w.name)
                    }}
                    className="px-1 py-1.5 opacity-70 hover:opacity-100"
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
                      className="py-1.5 pl-1 pr-2.5 opacity-70 hover:opacity-100"
                    >
                      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor" aria-hidden="true">
                        <path d="M8 6.6 4.7 3.3 3.3 4.7 6.6 8l-3.3 3.3 1.4 1.4L8 9.4l3.3 3.3 1.4-1.4L9.4 8l3.3-3.3-1.4-1.4L8 6.6Z" />
                      </svg>
                    </button>
                  ) : null}
                </>
              ) : null}
            </span>
          )
        })}
        <button
          type="button"
          onClick={onCreate}
          title={t('workspace.new')}
          aria-label={t('workspace.new')}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-surface-2)] text-sm font-bold text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-2-hover)] hover:text-[var(--color-text-strong)]"
        >
          +
        </button>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={exportAll}
          className="rounded-full bg-[var(--color-surface-2)] px-3 py-1.5 text-[var(--text-micro)] font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-2-hover)] hover:text-[var(--color-text-strong)]"
        >
          {t('workspace.exportAll')}
        </button>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="rounded-full bg-[var(--color-surface-2)] px-3 py-1.5 text-[var(--text-micro)] font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-2-hover)] hover:text-[var(--color-text-strong)]"
        >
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
