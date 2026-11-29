import { useState } from 'react'
import { Composer } from './components/Composer'
import { Preview } from './components/Preview'
import { Button, SectionTitle } from './components/ui'
import type { MessageDraft } from './lib/types'
import { emptyDraft } from './lib/types'

export default function App() {
  const [draft, setDraft] = useState<MessageDraft>(emptyDraft())

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16">
      <header className="flex items-center justify-between py-5">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          <span className="text-lg font-bold tracking-tight text-[var(--color-text-strong)]">
            fluhook
          </span>
        </div>
        <a
          href="https://github.com/horizzon3507/fluhook"
          target="_blank"
          rel="noreferrer noopener"
          className="text-[var(--text-meta)] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text-strong)]"
        >
          GitHub
        </a>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section>
          <SectionTitle>Compose</SectionTitle>
          <div className="mt-4">
            <Composer draft={draft} onChange={setDraft} />
          </div>
          <div className="mt-6 flex gap-3">
            <Button variant="quiet" onClick={() => setDraft(emptyDraft())}>
              Reset
            </Button>
          </div>
        </section>

        <section className="lg:sticky lg:top-5">
          <SectionTitle>Preview</SectionTitle>
          <div
            className="ledge-card mt-4 overflow-hidden p-0"
            aria-live="polite"
          >
            <div className="border-b border-[var(--color-border-subtle)] px-4 py-2.5">
              <span className="text-[var(--text-micro)] font-semibold text-[var(--color-text-faint)]">
                # your-channel
              </span>
            </div>
            <Preview draft={draft} />
          </div>
        </section>
      </div>
    </div>
  )
}
