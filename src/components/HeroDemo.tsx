import { useEffect, useState } from 'react'
import { Preview } from './Preview'
import type { MessageDraft } from '../lib/types'

const MESSAGE = 'community game night this **friday** 🎮'

const EMBED = {
  id: 'demo',
  title: 'Game night — bracket and snacks',
  description: 'We start at 8pm sharp.\nBring your own controller if you have one.',
  color: 16483132,
  fields: [
    { name: 'When', value: 'Fri 20:00', inline: true },
    { name: 'Where', value: '#game-night', inline: true },
  ],
  footer: { text: 'Sent with fluhook' },
}

export default function HeroDemo() {
  const [typed, setTyped] = useState(0)
  const [posted, setPosted] = useState(false)

  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = []
    let cancelled = false
    const later = (fn: () => void, ms: number) => {
      timers.push(setTimeout(() => !cancelled && fn(), ms))
    }

    const run = () => {
      setTyped(0)
      setPosted(false)
      for (let i = 1; i <= MESSAGE.length; i++) {
        later(() => setTyped(i), 500 + i * 42)
      }
      const doneAt = 500 + MESSAGE.length * 42
      later(() => setPosted(true), doneAt + 500)
      later(() => setTyped(0), doneAt + 500)
      later(run, doneAt + 4200)
    }
    run()
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [])

  const draft: MessageDraft = {
    content: MESSAGE,
    username: 'fluhook',
    avatarUrl: '',
    embeds: [EMBED],
  }

  return (
    <div className="w-full max-w-md overflow-hidden rounded-[var(--radius-l)] border border-[var(--color-border-strong)] bg-[var(--color-surface-1)] shadow-[0_24px_70px_-20px_rgb(0_0_0/.6)]">
      <div className="border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-2)] px-4 py-2.5 text-left text-[var(--text-micro)] font-semibold text-white/80">
        # announcements
      </div>
      <div className="min-h-[220px] p-4 text-left">
        {posted && (
          <div className="animate-[heroPost_.45s_cubic-bezier(.2,.9,.25,1)_both]">
            <Preview draft={draft} />
          </div>
        )}
      </div>
      <div className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] px-4 py-3">
        <div className="flex items-center gap-2 rounded-[var(--radius-s)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-2)] px-3 py-2 text-left font-mono text-[var(--text-micro)] text-white/85">
          <span className="truncate">
            {posted ? '' : MESSAGE.slice(0, typed)}
            <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] animate-pulse bg-[#fb923c]" aria-hidden="true" />
          </span>
        </div>
      </div>
      <style>{`@keyframes heroPost { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }`}</style>
    </div>
  )
}
