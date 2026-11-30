import { cloneElement, useEffect, useState, type ReactElement, type ReactNode } from 'react'

const THEME_KEY = 'fluhook:theme'
import { Composer } from './components/Composer'
import { Preview } from './components/Preview'
import { SendPanel } from './components/SendPanel'
import { Button, Field, Input, SectionTitle } from './components/ui'
import { LanguagePicker } from './components/LanguagePicker'
import BlurText from './components/bits/BlurText'
import MicroSlats from './components/bits/MicroSlats'
import { WorkspaceBar } from './components/WorkspaceBar'
import { I18nProvider, useT } from './lib/i18n'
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

function useExperimentalTheme(): [boolean, (v: boolean) => void] {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'experimental'
    } catch {
      return false
    }
  })
  useEffect(() => {
    if (on) document.documentElement.dataset.theme = 'experimental'
    else delete document.documentElement.dataset.theme
    try {
      localStorage.setItem(THEME_KEY, on ? 'experimental' : 'dark')
    } catch {
      // best-effort
    }
  }, [on])
  return [on, setOn]
}

function Shell() {
  const t = useT()
  const [experimental, setExperimental] = useExperimentalTheme()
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
      className="text-[var(--color-text-muted)] underline underline-offset-2 hover:text-[var(--color-text-strong)]"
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
      className="text-[var(--color-text-muted)] underline underline-offset-2 hover:text-[var(--color-text-strong)]"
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
    <div className="relative mx-auto max-w-6xl px-5 pb-16 sm:px-8">


      <header className="flex items-center justify-between py-5">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          <span className="text-lg font-semibold tracking-tight text-white">fluhook</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setExperimental(!experimental)}
            aria-pressed={experimental}
            title={t('theme.experimental')}
            className={`r3d flex items-center gap-1.5 rounded-[var(--radius-xs)] px-2.5 py-1.5 text-[var(--text-micro)] font-medium select-none ${
              experimental ? 'r3d-accent' : 'r3d-quiet text-white/85'
            }`}
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
              <path d="M6 1.5h4M7 1.5v4.2l-4 7A1.8 1.8 0 0 0 4.6 15h6.8a1.8 1.8 0 0 0 1.6-2.6l-4-7V1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4.5 10.5h7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            {t('theme.experimental')}
          </button>
          <LanguagePicker />
          <GitHubLink className="flex items-center gap-2 text-[var(--text-meta)] font-medium text-white/80 hover:text-white" />
        </div>
      </header>

      <section className="relative pb-8 pt-4">
        <div
          className="pointer-events-none absolute inset-x-0 -top-24 -z-10 h-[140%] overflow-hidden"
          aria-hidden="true"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, black 55%, transparent 95%)',
            maskImage: 'linear-gradient(to bottom, black 55%, transparent 95%)',
          }}
        >
        <MicroSlats
          preset="swell"
          color="#431407"
          glintColor="#fb923c"
          backgroundColor="transparent"
          slatWidth={9}
          slatHeight={22}
          gap={4}
          roundness={0.75}
          contrast={0.6}
          scale={2.2}
          fog={1.1}
          stretch={0.55}
          interactive
          cursorStrength={1}
          cursorSize={56}
          swirl={0.5}
          trail={1.8}
          intro
          style={{ width: '100%', height: '100%' }}
        />
        </div>

        <h1 className="relative max-w-2xl text-[clamp(1.9rem,1.3rem+2.4vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-white">
          <BlurText
            key={t('hero.title')}
            text={t('hero.title')}
            animateBy="words"
            direction="bottom"
            delay={60}
            stepDuration={0.35}
          />
        </h1>
        <p className="relative mt-4 max-w-xl text-[var(--text-lead)] leading-relaxed text-[var(--color-text-muted)]">
          {t('hero.tagline')}
        </p>
        <div className="relative mt-4 flex flex-wrap items-center gap-2">
          {[t('hero.live'), t('hero.multi'), t('hero.tracking'), t('hero.agpl')].map(
            (label) => (
              <span
                key={label}
                className="rounded-full border border-[var(--color-border-subtle)] px-3 py-1 text-[var(--text-micro)] font-medium text-[var(--color-text-faint)]"
              >
                {label}
              </span>
            ),
          )}
        </div>
      </section>

      <div className="mb-6">
        <WorkspaceBar
          workspaces={workspaces}
          activeId={activeId}
          feedback={(text, kind) => setWsFeedback({ text, kind })}
          onSelect={(id) => setState((state) => ({ ...state, activeId: id }))}
          onCreate={createWorkspace}
          onRename={renameWorkspace}
          onDelete={deleteWorkspace}
          onImport={importWorkspaces}
        />
      </div>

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

          <div className="ledge-card mt-6 p-5">
            <h3 className="mb-3 text-[var(--text-subheading)] font-semibold text-[var(--color-text-strong)]">
              {t('send.title')}
            </h3>
            <SendPanel draft={draft} workspaceId={activeId} onLoadDraft={setDraft} />
          </div>
        </section>
      </div>

      {wsFeedback ? (
        <p
          role="status"
          className={`mt-3 text-[var(--text-meta)] font-medium ${
            wsFeedback.kind === 'success'
              ? 'text-[var(--color-success-text)]'
              : 'text-[var(--color-danger-text)]'
          }`}
        >
          {wsFeedback.text}
        </p>
      ) : null}

      <footer
        className="relative mt-20 pb-8 pt-2"
        style={{
          marginLeft: 'calc(50% - 50vw)',
          marginRight: 'calc(50% - 50vw)',
          backgroundColor: 'oklch(9.5% .005 70)',
          borderTop: '1px solid var(--color-border-subtle)',
        }}
      >
        <svg
          viewBox="0 0 560 28"
          className="absolute -top-2 left-0 h-7 w-full text-[var(--color-border-strong)]"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 14 C 23 4, 47 4, 70 14 S 116 24, 140 14 S 186 4, 210 14 S 256 24, 280 14 S 326 4, 350 14 S 396 24, 420 14 S 466 4, 490 14 S 536 24, 560 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.35"
          />
        </svg>
        <div className="mx-auto max-w-6xl px-5 sm:px-8"><div className="grid gap-10 pt-10 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <img src="/favicon.svg" alt="" className="h-7 w-7" />
              <span className="text-[15px] font-semibold tracking-tight text-[var(--color-text-strong)]">fluhook</span>
            </div>
            <p className="mt-3 max-w-xs text-[var(--text-micro)] leading-relaxed text-[var(--color-text-faint)]">
              {t('hero.tagline')}
            </p>
          </div>
          <nav aria-label="Project" className="text-[var(--text-micro)]">
            <h4 className="text-[var(--text-micro)] font-medium text-[var(--color-text-muted)]">Project</h4>
            <ul className="mt-3 space-y-2">
              {[
                ['GitHub', 'https://github.com/horizzon3507/fluhook'],
                ['Issues', 'https://github.com/horizzon3507/fluhook/issues'],
                [t('footer.agpl'), 'https://github.com/horizzon3507/fluhook/blob/main/LICENSE'],
                ['Changelog', 'https://github.com/horizzon3507/fluhook/blob/main/CHANGELOG.md'],
              ].map(([label, href]) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-[var(--color-text-faint)] transition-colors duration-150 hover:text-[var(--color-text-strong)]"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Fluxer" className="text-[var(--text-micro)]">
            <h4 className="text-[var(--text-micro)] font-medium text-[var(--color-text-muted)]">Fluxer</h4>
            <ul className="mt-3 space-y-2">
              {[
                ['fluxer.com', 'https://fluxer.com'],
                ['React Bits', 'https://reactbits.dev'],
              ].map(([label, href]) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-[var(--color-text-faint)] transition-colors duration-150 hover:text-[var(--color-text-strong)]"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-10 border-t border-[var(--color-border-subtle)] pt-5 text-[var(--text-micro)] text-[var(--color-text-faint)]">
          <p>
            {footerNodes} {t('footer.disclaimer')}
          </p>
        </div>
        </div>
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
