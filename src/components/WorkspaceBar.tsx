import { useRef, useState } from 'react'
import GooeyNav from './bits/GooeyNav'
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
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  const activeIndex = Math.max(0, workspaces.findIndex((w) => w.id === activeId))
  const active = workspaces[activeIndex]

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
    if (editing && active) onRename(active.id, editName.trim())
    setEditing(false)
  }

  const iconBtn =
    'flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] text-[var(--color-text-faint)] transition-colors duration-150 hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-strong)]'

  return (
    <div className="flex flex-wrap items-center gap-2">
      {editing ? (
        <input
          autoFocus
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onBlur={commitRename}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitRename()
            if (e.key === 'Escape') setEditing(false)
          }}
          aria-label={t('workspace.rename')}
          className="flux-field w-44 px-2.5 py-1.5 text-[var(--text-meta)]"
        />
      ) : (
        <GooeyNav
          key={workspaces.map((w) => w.id + (w.name || '')).join('|')}
          items={workspaces.map((w) => ({ label: w.name || t('workspace.untitled') }))}
          activeIndex={activeIndex}
          onChange={(i) => {
            const ws = workspaces[i]
            if (ws) onSelect(ws.id)
          }}
          theme="dark"
          color="#fb923c"
          size="sm"
          frame
          particleCount={14}
          spread={52}
          animationTime={550}
          timeVariance={260}
          gooeyness={0.55}
          wobble={0.55}
        />
      )}

      <button
        type="button"
        onClick={onCreate}
        title={t('workspace.new')}
        aria-label={t('workspace.new')}
        className={iconBtn}
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
          <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => {
          setEditing(true)
          setEditName(active?.name ?? '')
        }}
        title={t('workspace.rename')}
        aria-label={t('workspace.rename')}
        className={iconBtn}
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <path d="M11.7 1.3a1 1 0 0 1 1.4 0l1.6 1.6a1 1 0 0 1 0 1.4l-8.3 8.3-3.4 1.2a.5.5 0 0 1-.62-.62l1.2-3.4 8.1-8.5Zm1.6 2.2-1-1-7.6 7.9-.6 1.7 1.7-.6 7.5-8Z" />
        </svg>
      </button>
      {workspaces.length > 1 ? (
        <button
          type="button"
          onClick={() => active && onDelete(active.id)}
          title={t('workspace.delete')}
          aria-label={t('workspace.delete')}
          className={`${iconBtn} hover:text-[var(--color-danger-text)]`}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            <path d="M8 6.6 4.7 3.3 3.3 4.7 6.6 8l-3.3 3.3 1.4 1.4L8 9.4l3.3 3.3 1.4-1.4L9.4 8l3.3-3.3-1.4-1.4L8 6.6Z" />
          </svg>
        </button>
      ) : null}

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={exportAll}
          className="rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] px-2.5 py-1.5 text-[var(--text-micro)] font-medium text-[var(--color-text-faint)] transition-colors duration-150 hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-strong)]"
        >
          {t('workspace.exportAll')}
        </button>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] px-2.5 py-1.5 text-[var(--text-micro)] font-medium text-[var(--color-text-faint)] transition-colors duration-150 hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-strong)]"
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
