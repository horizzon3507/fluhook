import { useEffect, useState } from 'react'
import { Composer } from './components/Composer'
import { Preview } from './components/Preview'
import { SendPanel } from './components/SendPanel'
import { Button, Field, Input, SectionTitle } from './components/ui'
import { loadDraft, saveDraft } from './lib/storage'
import type { MessageDraft } from './lib/types'
import { emptyDraft } from './lib/types'

export default function App() {
  const [draft, setDraft] = useState<MessageDraft>(loadDraft)

  useEffect(() => {
    saveDraft(draft)
  }, [draft])

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16">
      <header className="flex items-center justify-between py-5">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          <span className="text-lg font-bold tracking-tight text-white">
            fluhook
          </span>
        </div>
        <a
          href="https://github.com/horizzon3507/fluhook"
          target="_blank"
          rel="noreferrer noopener"
          className="flex items-center gap-2 text-[var(--text-meta)] font-medium text-white/80 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
          </svg>
          GitHub
        </a>
      </header>

      <section className="pb-10 pt-8 text-center">
        <h1 className="text-[var(--text-display)] font-bold leading-[1.06] tracking-[-0.02em] text-white">
          Hook your community.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[var(--text-lead)] leading-relaxed text-white/85">
          Compose webhook messages for Fluxer and see exactly how they
          render. Requests go straight from your browser to your instance —
          no accounts, no tracking.
        </p>
        <div className="mx-auto mt-5 flex max-w-lg flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[var(--text-meta)] text-white/75">
          <span>◆ Live preview</span>
          <span>◆ Multi-embed</span>
          <span>◆ No tracking</span>
          <span>◆ AGPL open source</span>
        </div>
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section>
          <div className="ledge-card p-5">
          <SectionTitle>Compose</SectionTitle>
          <div className="mt-4">
            <Composer draft={draft} onChange={setDraft} />
          </div>
          <div className="mt-4 flex gap-3">
            <Button variant="quiet" onClick={() => setDraft(emptyDraft())}>
              Reset
            </Button>
          </div>
          </div>

          <div className="ledge-card mt-6 p-5">
            <h3 className="text-[var(--text-subheading)] font-bold text-[var(--color-text-strong)]">
              Identity override
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field
                label="Webhook name"
                hint="Defaults to the webhook's own name"
              >
                <Input
                  value={draft.username}
                  onChange={(e) => setDraft({ ...draft, username: e.target.value })}
                  placeholder="Captain Hook"
                />
              </Field>
              <Field label="Avatar URL">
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
          <div
            className="ledge-card overflow-hidden p-0"
            aria-live="polite"
          >
            <div className="border-b border-[var(--color-border-subtle)] px-4 py-2.5">
              <span className="text-[var(--text-micro)] font-semibold text-[var(--color-text-faint)]">
                # your-channel
              </span>
            </div>
            <Preview draft={draft} />
          </div>

          <div className="ledge-card mt-6 p-5">
            <h3 className="mb-3 text-[var(--text-subheading)] font-bold text-[var(--color-text-strong)]">
              Send
            </h3>
            <SendPanel draft={draft} onLoadDraft={setDraft} />
          </div>
        </section>
      </div>

      <footer className="mt-16 border-t border-white/20 pt-6 pb-4 text-center text-[var(--text-micro)] text-white/60">
        <a
          href="https://github.com/horizzon3507/fluhook"
          target="_blank"
          rel="noreferrer noopener"
          aria-label="fluhook on GitHub"
          className="mb-3 inline-block text-white/70 transition-colors hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
          </svg>
        </a>
        <p>
          fluhook is free and open source under the{' '}
          <a
            href="https://github.com/horizzon3507/fluhook/blob/main/LICENSE"
            target="_blank"
            rel="noreferrer noopener"
            className="text-white/85 underline underline-offset-2 hover:text-white"
          >
            AGPL licence
          </a>
          , like{' '}
          <a
            href="https://fluxer.com"
            target="_blank"
            rel="noreferrer noopener"
            className="text-white/85 underline underline-offset-2 hover:text-white"
          >
            Fluxer
          </a>{' '}
          itself. Not affiliated with Fluxer.
        </p>
      </footer>
    </div>
  )
}
