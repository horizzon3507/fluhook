import { useEffect, useState } from 'react'
import { Composer } from './components/Composer'
import { Preview } from './components/Preview'
import { SendPanel } from './components/SendPanel'
import { Button, SectionTitle } from './components/ui'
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
          className="text-[var(--text-meta)] font-medium text-white/80 hover:text-white"
        >
          GitHub
        </a>
      </header>

      <section className="pb-10 pt-8 text-center">
        <h1 className="text-[var(--text-display)] font-bold leading-[1.06] tracking-[-0.02em] text-white">
          Hook your community.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[var(--text-lead)] leading-relaxed text-white/85">
          Craft webhook messages for Fluxer with live preview, multi-embed
          support and zero accounts — requests go straight from your browser
          to your instance.
        </p>
        <div className="mx-auto mt-5 flex max-w-lg flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[var(--text-meta)] text-white/75">
          <span>◆ Live preview</span>
          <span>◆ Multi-embed</span>
          <span>◆ No tracking</span>
          <span>◆ AGPL open source</span>
        </div>
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section className="ledge-card p-5">
          <SectionTitle>Compose</SectionTitle>
          <div className="mt-4">
            <Composer draft={draft} onChange={setDraft} />
          </div>
          <div className="mt-6 border-t border-[var(--color-border-subtle)] pt-5">
            <SendPanel draft={draft} onLoadDraft={setDraft} />
          </div>
          <div className="mt-4 flex gap-3">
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

      <footer className="mt-16 border-t border-white/20 pt-6 pb-4 text-center text-[var(--text-micro)] text-white/60">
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
