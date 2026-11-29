import { cloneElement, useEffect, useState, type ReactElement, type ReactNode } from 'react'
import { Composer } from './components/Composer'
import { Preview } from './components/Preview'
import { SendPanel } from './components/SendPanel'
import { Button, Field, Input, SectionTitle } from './components/ui'
import { WorkspaceBar } from './components/WorkspaceBar'
import { I18nProvider, LANGUAGES, useI18n, useT } from './lib/i18n'
import { loadWorkspaces, saveWorkspaces } from './lib/storage'
import type { Workspace } from './lib/types'
import { emptyDraft, newId } from './lib/types'

const GH_ICON = (
  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
)

function GitHubLink({ className = '', iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  const t = useT()
  return (
    <a
      href="https://github.com/horizzon3507/fluhook"
      target="_blank"
      rel="noreferrer noopener"
      aria-label="fluhook on GitHub"
      className={className}
    >
      <svg viewBox="0 0 24 24" className={iconOnly ? 'h-6 w-6' : 'h-5 w-5'} fill="currentColor" aria-hidden="true">
        {GH_ICON}
      </svg>
      {iconOnly ? null : t('nav.github')}
    </a>
  )
}

function Shell() {
  const t = useT()
  const { lang, setLang } = useI18n()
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
      workspaces: s.workspaces.map((w) =>
        w.id === activeId ? { ...w, draft: next } : w,
      ),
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
      return {
        workspaces,
        activeId: s.activeId === id ? workspaces[0].id : s.activeId,
      }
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

  const footerParts = t('footer.text', { agpl: '{agpl}', fluxer: '{fluxer}' })
  const agplLink = (
    <a
      key="agpl"
      href="https://github.com/horizzon3507/fluhook/blob/main/LICENSE"
      target="_blank"
      rel="noreferrer noopener"
      className="text-white/85 underline underline-offset-2 hover:text-white"
    >
      {t('footer.agpl')}
    </a>
  )
  const fluxerLink = (
    <a
      key="fluxer"
      href="https://fluxer.com"
      target="_blank"
      rel="noreferrer noopener"
      className="text-white/85 underline underline-offset-2 hover:text-white"
    >
      Fluxer
    </a>
  )
  const footerNodes = (() => {
    const out: ReactNode[] = []
    let rest = footerParts
    let k = 0
    const links: Record<string, ReactNode> = { '{agpl}': agplLink, '{fluxer}': fluxerLink }
    while (rest.length) {
      const next = Object.keys(links)
        .map((key) => ({ key, i: rest.indexOf(key) }))
        .filter((x) => x.i >= 0)
        .sort((a, b) => a.i - b.i)[0]
      if (!next) {
        out.push(rest)
        break
      }
      if (next.i > 0) out.push(rest.slice(0, next.i))
      out.push(cloneElement(links[next.key] as ReactElement, { key: `l${k++}` }))
      rest = rest.slice(next.i + next.key.length)
    }
    return out
  })()

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16">
      <header className="flex items-center justify-between py-5">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          <span className="text-lg font-bold tracking-tight text-white">
            fluhook
          </span>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as typeof lang)}
            aria-label="Language"
            className="cursor-pointer rounded-[var(--radius-xs)] border border-white/25 bg-transparent px-2 py-1 text-[var(--text-micro)] font-medium text-white/80 hover:border-white/50 [&>option]:bg-[oklch(22%_.09_277)]"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <GitHubLink className="flex items-center gap-2 text-[var(--text-meta)] font-medium text-white/80 hover:text-white" />
        </div>
      </header>

      <section className="pb-12 pt-10 text-center">
        <h1 className="text-[clamp(3.25rem,1.5rem+7vw,6.5rem)] font-bold leading-[1.02] tracking-[-0.025em] text-white">
          {t('hero.title')}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[var(--text-lead)] leading-relaxed text-white/85">
          {t('hero.tagline')}
        </p>
        <div className="mx-auto mt-5 flex max-w-lg flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[var(--text-meta)] text-white/75">
          <span>◆ {t('hero.live')}</span>
          <span>◆ {t('hero.multi')}</span>
          <span>◆ {t('hero.tracking')}</span>
          <span>◆ {t('hero.agpl')}</span>
        </div>
      </section>

      <WorkspaceBar
        workspaces={workspaces}
        activeId={activeId}
        feedback={(text, kind) => setWsFeedback({ text, kind })}
        onSelect={(id) => setState((s) => ({ ...s, activeId: id }))}
        onCreate={createWorkspace}
        onRename={renameWorkspace}
        onDelete={deleteWorkspace}
        onImport={importWorkspaces}
      />
      {wsFeedback ? (
        <p
          role="status"
          className={`-mt-5 mb-5 text-[var(--text-meta)] font-medium ${
            wsFeedback.kind === 'success'
              ? 'text-[var(--color-success-text)]'
              : 'text-[var(--color-danger-text)]'
          }`}
        >
          {wsFeedback.text}
        </p>
      ) : null}

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section>
          <div className="ledge-card p-5">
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

          <div className="ledge-card mt-6 p-5">
            <h3 className="text-[var(--text-subheading)] font-bold text-[var(--color-text-strong)]">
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

          <div className="ledge-card mt-6 p-5">
            <h3 className="mb-3 text-[var(--text-subheading)] font-bold text-[var(--color-text-strong)]">
              {t('send.title')}
            </h3>
            <SendPanel draft={draft} workspaceId={activeId} onLoadDraft={setDraft} />
          </div>
        </section>
      </div>

      <footer className="mt-16 border-t border-white/20 pt-6 pb-4 text-center text-[var(--text-micro)] text-white/60">
        <GitHubLink
          iconOnly
          className="mb-3 inline-block text-white/70 transition-colors hover:text-white"
        />
        <p>
          {footerNodes} {t('footer.disclaimer')}
        </p>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  )
}
