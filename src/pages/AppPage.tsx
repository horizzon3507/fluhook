import { useEffect, useState } from 'react'
import { Composer } from '../components/Composer'
import { Preview } from '../components/Preview'
import { SendPanel } from '../components/SendPanel'
import { Button, Field, Input, SectionTitle } from '../components/ui'
import { LanguagePicker } from '../components/LanguagePicker'
import { WorkspaceSidebar } from '../components/WorkspaceSidebar'
import PillNav from '../components/bits/PillNav'
import { I18nProvider, useT } from '../lib/i18n'
import { loadWorkspaces, saveWorkspaces } from '../lib/storage'
import type { Workspace } from '../lib/types'
import { emptyDraft, newId } from '../lib/types'

function Creator() {
  const t = useT()
  const [state, setState] = useState(loadWorkspaces)
  const [wsFeedback, setWsFeedback] = useState<{ text: string; kind: 'success' | 'error' } | null>(null)

  const { workspaces, activeId } = state
  const active = workspaces.find((w) => w.id === activeId) ?? workspaces[0]
  const draft = active.draft

  useEffect(() => {
    saveWorkspaces(workspaces, activeId)
  }, [workspaces, activeId])

  const setDraft = (next: typeof draft) =>
    setState((s) => ({
      ...s,
      workspaces: s.workspaces.map((w) => (w.id === activeId ? { ...w, draft: next } : w)),
    }))

  const createWorkspace = () =>
    setState((s) => {
      const ws: Workspace = { id: newId(), name: '', draft: emptyDraft() }
      return { workspaces: [...s.workspaces, ws], activeId: ws.id }
    })

  const deleteWorkspace = (id: string) =>
    setState((s) => {
      if (s.workspaces.length <= 1) return s
      const workspaces = s.workspaces.filter((w) => w.id !== id)
      return { workspaces, activeId: s.activeId === id ? workspaces[0].id : s.activeId }
    })

  const renameWorkspace = (id: string, name: string) =>
    setState((s) => ({
      ...s,
      workspaces: s.workspaces.map((w) => (w.id === id ? { ...w, name } : w)),
    }))

  const importWorkspaces = (imported: Workspace[]) =>
    setState((s) => ({
      workspaces: [...s.workspaces, ...imported],
      activeId: imported[0]?.id ?? s.activeId,
    }))

  return (
    <div className="relative mx-auto max-w-6xl px-5 pb-16 sm:px-8 lg:pl-80">
      <div className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <PillNav
          logo="/favicon.svg"
          logoAlt="fluhook"
          logoHref="/"
          items={[
            { label: t('nav.features'), href: '/#features' },
            { label: t('nav.how'), href: '/#how' },
            { label: t('nav.oss'), href: '/#oss' },
            { label: t('nav.app'), href: '/app' },
          ]}
          activeHref="/app"
          layout="split"
          itemStyle="plain"
          hoverEffect="glide"
          indicator="pill"
          bounce={0.25}
          surface="glass"
          highlightColor="#fb923c"
          barColor="#1a1713"
          textColor="#ffffff"
        />
      </div>
      <div className="fixed right-4 top-4 z-50">
        <LanguagePicker />
      </div>
      <div className="h-24" />

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <WorkspaceSidebar
          workspaces={workspaces}
          activeId={activeId}
          feedback={(text, kind) => setWsFeedback({ text, kind })}
          onSelect={(id) => setState((state) => ({ ...state, activeId: id }))}
          onCreate={createWorkspace}
          onRename={renameWorkspace}
          onDelete={deleteWorkspace}
          onImport={importWorkspaces}
        />

      <div className="grid flex-1 items-start gap-10 lg:grid-cols-2">
        <section>
          <div className="ledge-card p-6">
            <SectionTitle>{t('compose.title')}</SectionTitle>
            <div className="mt-4">
              <Composer draft={draft} onChange={setDraft} />
            </div>
            <div className="mt-4 flex gap-3">
              <Button variant="quiet" onClick={() => setDraft(emptyDraft())}>
                {t('compose.reset')}
              </Button>
            </div>
          </div>

          <div className="ledge-card mt-8 p-6">
            <h3 className="text-[var(--text-subheading)] font-semibold text-[var(--color-text-strong)]">
              {t('identity.title')}
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label={t('identity.name')} hint={t('identity.nameHint')}>
                <Input
                  value={draft.username}
                  onChange={(e) => setDraft({ ...draft, username: e.target.value })}
                  placeholder={t('identity.namePlaceholder')}
                />
              </Field>
              <Field label={t('identity.avatarUrl')}>
                <Input
                  value={draft.avatarUrl}
                  onChange={(e) => setDraft({ ...draft, avatarUrl: e.target.value })}
                  placeholder="https://…"
                />
              </Field>
            </div>
          </div>
        </section>

        <section className="lg:sticky lg:top-5">
          <div className="ledge-card overflow-hidden p-0" aria-live="polite">
            <div className="border-b border-[var(--color-border-subtle)] px-4 py-2.5">
              <span className="text-[var(--text-micro)] font-semibold text-[var(--color-text-faint)]">
                {t('preview.channel')}
              </span>
            </div>
            <Preview draft={draft} />
          </div>

          <div className="ledge-card mt-8 p-6">
            <h3 className="mb-3 text-[var(--text-subheading)] font-semibold text-[var(--color-text-strong)]">
              {t('send.title')}
            </h3>
            <SendPanel draft={draft} workspaceId={activeId} onLoadDraft={setDraft} />
          </div>
        </section>
      </div>

      </div>

      {wsFeedback ? (
        <p
          role="status"
          className={`mt-3 text-[var(--text-meta)] font-medium ${
            wsFeedback.kind === 'success' ? 'text-[var(--color-success-text)]' : 'text-[var(--color-danger-text)]'
          }`}
        >
          {wsFeedback.text}
        </p>
      ) : null}
    </div>
  )
}

export default function AppPage() {
  return (
    <I18nProvider>
      <Creator />
    </I18nProvider>
  )
}
