import { useRef, useState } from 'react'
import { useT } from '../lib/i18n'
import { exportAllJson, importAllJson } from '../lib/storage'
import type { Workspace } from '../lib/types'

export function WorkspaceSidebar({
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
    const blob = new Blob([exportAllJson(workspaces)], { type: 'application/json' })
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

  const startRename = (id: string, current: string) => {
    setEditingId(id)
    setEditName(current)
  }

  return (
    <aside className="flex w-56 shrink-0 flex-col rounded-[var(--radius-l)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-1)] lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:h-screen lg:w-60 lg:rounded-none lg:border-y-0 lg:border-l-0">
      <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-4 py-3">
        <span className="text-[var(--text-micro)] font-medium uppercase tracking-[0.12em] text-[var(--color-text-faint)]">
          {t('workspace.title')}
        </span>
        <button
          type="button"
          onClick={onCreate}
          title={t('workspace.new')}
          aria-label={t('workspace.new')}
          className="flex h-6 w-6 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] text-[var(--color-text-faint)] transition-colors duration-150 hover:border-[#fb923c] hover:text-[#fb923c]"
        >
          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
            <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-2" aria-label={t('workspace.title')}>
        <ul className="flex flex-col gap-0.5">
          {workspaces.map((ws) => {
            const isActive = ws.id === activeId
            const name = ws.name.trim() || t('workspace.untitled')
            return (
              <li key={ws.id} className="group relative">
                {editingId === ws.id ? (
                  <input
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
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelect(ws.id)}
                    onDoubleClick={() => startRename(ws.id, ws.name)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative flex w-full items-center rounded-[var(--radius-s)] px-3 py-2 text-left text-[var(--text-meta)] transition-colors duration-150 ${
                      isActive
                        ? 'bg-[rgb(251_146_60/.1)] font-medium text-white'
                        : 'text-[var(--color-text-muted)] hover:bg-[rgb(255_255_255/.04)] hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-[#fb923c]" aria-hidden="true" />
                    )}
                    <span className="flex-1 truncate pl-1">{name}</span>
                    <span className="hidden items-center gap-0.5 group-hover:flex">
                      <span
                        role="button"
                        tabIndex={-1}
                        aria-label={t('workspace.rename')}
                        title={t('workspace.rename')}
                        onClick={(e) => {
                          e.stopPropagation()
                          startRename(ws.id, ws.name)
                        }}
                        className="flex h-5 w-5 items-center justify-center rounded text-[var(--color-text-faint)] hover:text-white"
                      >
                        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
                          <path d="M8.5 1.9a1.1 1.1 0 0 1 1.6 1.6L4 9.6 1.7 10.2 2.3 7.9l6.2-6Z" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      {workspaces.length > 1 && (
                        <span
                          role="button"
                          tabIndex={-1}
                          aria-label={t('workspace.delete')}
                          title={t('workspace.delete')}
                          onClick={(e) => {
                            e.stopPropagation()
                            onDelete(ws.id)
                          }}
                          className="flex h-5 w-5 items-center justify-center rounded text-[var(--color-text-faint)] hover:text-[var(--color-danger-text)]"
                        >
                          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
                            <path d="M2 3h8M4.5 3V2h3v1M3 3l.5 7h5L9 3" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      )}
                    </span>
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="flex gap-2 border-t border-[var(--color-border-subtle)] p-3">
        <button
          type="button"
          onClick={exportAll}
          className="flex-1 rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] px-2 py-1.5 text-[var(--text-micro)] font-medium text-[var(--color-text-muted)] transition-colors duration-150 hover:border-[var(--color-border-strong)] hover:text-white"
        >
          {t('workspace.exportAll')}
        </button>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="flex-1 rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] px-2 py-1.5 text-[var(--text-micro)] font-medium text-[var(--color-text-muted)] transition-colors duration-150 hover:border-[var(--color-border-strong)] hover:text-white"
        >
          {t('workspace.importAll')}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void importAll(file)
            e.target.value = ''
          }}
        />
      </div>
    </aside>
  )
}
