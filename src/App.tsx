import BlurText from './components/bits/BlurText'
import Beams from './components/bits/Beams'
import PillNav from './components/bits/PillNav'
import SpotlightCard from './components/bits/SpotlightCard'
import SpecularButton from './components/bits/SpecularButton'
import HeroDemo from './components/HeroDemo'
import AppPage from './pages/AppPage'
import { Preview } from './components/Preview'
import { I18nProvider, useT } from './lib/i18n'
import type { MessageDraft } from './lib/types'

const APP_HREF = (() => {
  const h = window.location.hostname
  if (h === 'localhost' || h === '127.0.0.1' || h.endsWith('.devinapps.com')) return '/app'
  return `https://app.${h}`
})()

const SAMPLE: MessageDraft = {
  content: 'weekend fishing trip is **on** 🎣 — details below',
  username: 'fluhook',
  avatarUrl: '',
  embeds: [
    {
      id: 'sample',
      title: 'Saturday at the north pier',
      description: 'Meet at 6am sharp. Bring your own bait.\nRain moves the trip to Sunday.',
      color: 16483132,
      fields: [
        { name: 'When', value: 'Sat 6:00', inline: true },
        { name: 'Where', value: 'North pier', inline: true },
      ],
      footer: { text: 'Sent with fluhook' },
    },
  ],
}

const ICONS = {
  eye: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  layers: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="m12 3 9 5-9 5-9-5 9-5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m3 12.5 9 5 9-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m3 17 9 5 9-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" opacity=".55" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  folder: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  smile: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8.5 14.5s1.2 1.5 3.5 1.5 3.5-1.5 3.5-1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="9" cy="9.5" r=".8" fill="currentColor" />
      <circle cx="15" cy="9.5" r=".8" fill="currentColor" />
    </svg>
  ),
  globe: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 12h18M12 3c2.5 2.5 4 5.7 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.7-4-9s1.5-6.5 4-9Z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
}

const FEATURES = [
  { icon: ICONS.eye, title: 'Live preview', desc: 'The message renders as you type, exactly as it will land in the channel — markdown, embeds, jumbo emoji and all.' },
  { icon: ICONS.layers, title: 'Multi-embed', desc: 'Stack up to ten rich embeds with fields, images, footers and colors, arranged in the same grid Fluxer uses.' },
  { icon: ICONS.smile, title: 'Real emoji', desc: 'Unicode emoji render as proper glyphs and custom <:name:id> tags resolve inline, jumbo when the message is all emoji.' },
  { icon: ICONS.folder, title: 'Workspaces', desc: 'Keep every draft in its own workspace, rename and switch freely. Everything persists locally, nothing leaves the browser.' },
  { icon: ICONS.globe, title: 'Seven languages', desc: 'The interface speaks English, Português, Español, Deutsch, Français, हिन्दी and Bahasa Indonesia, detected on arrival.' },
  { icon: ICONS.shield, title: 'No tracking', desc: 'No accounts, no servers, no analytics. Webhook URLs stay in your localStorage and exports travel as plain JSON.' },
]

const STEPS = [
  { n: '01', title: 'Paste the webhook URL', desc: 'Create a webhook in your Fluxer community settings and drop the URL in. It never leaves your browser.' },
  { n: '02', title: 'Compose the message', desc: 'Write content, build embeds, override the name and avatar. Watch the exact render update live.' },
  { n: '03', title: 'Send, then edit', desc: 'Fire it into the channel, and edit it afterwards right from the same draft when something needs fixing.' },
]

function Shell() {
  const t = useT()

  return (
    <div className="relative">
      <div className="fixed inset-x-0 top-4 z-20 flex justify-center px-4">
        <PillNav
          logo="/favicon.svg"
          logoAlt="fluhook"
          logoHref="#top"
          items={[
            { label: 'Features', href: '#features' },
            { label: 'How it works', href: '#how' },
            { label: 'Open source', href: '#oss' },
            { label: 'App', href: APP_HREF },
          ]}
          theme="dark"
          layout="split"
          itemStyle="plain"
          hoverEffect="glide"
          indicator="pill"
          bounce={0.25}
          surface="glass"
          size="md"
          highlightColor="#fb923c"
          barColor="#1a1713"
          textColor="#ffffff"
        />
      </div>

      {/* hero */}
      <section id="top" className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <Beams color="#fb923c" beamWidth={140} rotation={30} speed={1} glow={0.6} opacity={0.85} style={{ width: '100%', height: '100%' }} />
        </div>
        <div
          className="absolute inset-0"
          aria-hidden="true"
          style={{ background: 'radial-gradient(ellipse 62% 52% at 50% 52%, rgb(13 11 9 / .72) 0%, rgb(13 11 9 / .38) 55%, transparent 100%)' }}
        />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-6 lg:grid-cols-2">
          <div className="flex flex-col items-center gap-5 text-center lg:items-start lg:text-left">
          <h1 className="max-w-3xl text-[clamp(2.2rem,1.4rem+3.4vw,3.6rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-white">
            <BlurText
              key={t('hero.title')}
              text={t('hero.title')}
              effect="blur"
              animateBy="words"
              direction="bottom"
              trigger="view"
              delay={200}
              stepDuration={0.35}
              blur={10}
              distance={20}
            />
          </h1>
          <p className="max-w-xl text-[var(--text-lead)] leading-relaxed text-white/70">{t('hero.tagline')}</p>
          <div className="mt-3 flex items-center gap-3">
            <SpecularButton
              size="md"
              radius={12}
              tint="#fb923c"
              tintOpacity={0.2}
              textColor="#ffffff"
              lineColor="#fdba74"
              baseColor="#7c2d12"
              intensity={0.9}
              idleIntensity={0.35}
              autoAnimate
              glow={1}
              followMouse
              proximity={250}
              onClick={() => document.querySelector('#features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              See what it does
            </SpecularButton>
            <SpecularButton
              size="md"
              radius={12}
              tint="#ffffff"
              tintOpacity={0.04}
              textColor="#f5f5f5"
              lineColor="#ffffff"
              baseColor="#525252"
              intensity={0}
              idleIntensity={0.3}
              followMouse
              proximity={250}
              onClick={() => window.open('https://github.com/horizzon3507/fluhook', '_blank', 'noopener')}
            >
              GitHub
            </SpecularButton>
          </div>
          </div>
          <div className="hidden justify-center lg:flex">
            <HeroDemo />
          </div>
        </div>
      </section>

      {/* features */}
      <section id="features" className="relative mx-auto max-w-5xl scroll-mt-24 px-6 py-32">
        <p className="text-[var(--text-micro)] font-medium uppercase tracking-[0.14em] text-[#fb923c]">Features</p>
        <h2 className="mt-2 max-w-xl text-[var(--text-title)] font-semibold leading-tight tracking-[-0.01em] text-white">
          Everything a webhook message can carry
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon, title, desc }) => (
            <SpotlightCard
              key={title}
              spotlightColor="rgb(251 146 60 / .14)"
              className="group rounded-[var(--radius-l)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-1)] p-7 transition-colors duration-200 hover:border-[var(--color-border-strong)]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-s)] border border-[var(--color-border-subtle)] bg-[rgb(251_146_60/.08)] text-[#fb923c]">
                {icon}
              </div>
              <h3 className="mt-5 text-[var(--text-subheading)] font-medium text-white">{title}</h3>
              <p className="mt-2 text-[var(--text-meta)] leading-relaxed text-[var(--color-text-muted)]">{desc}</p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* showcase */}
      <section className="relative border-y border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] py-32">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-6 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="text-[var(--text-micro)] font-medium uppercase tracking-[0.14em] text-[#fb923c]">Exact render</p>
            <h2 className="mt-2 text-[var(--text-title)] font-semibold leading-tight tracking-[-0.01em] text-white">
              What you type is what lands
            </h2>
            <p className="mt-4 text-[var(--text-meta)] leading-relaxed text-[var(--color-text-muted)]">
              This is not a mockup. The composer preview uses the same renderer you are looking at now — markdown, embed chrome, emoji and timestamps included — so nothing about the message surprises you after it is sent.
            </p>
          </div>
          <div className="overflow-hidden rounded-[var(--radius-l)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-1)]">
            <div className="border-b border-[var(--color-border-subtle)] px-4 py-2.5">
              <span className="text-[var(--text-micro)] font-medium text-[var(--color-text-faint)]"># fishing-trips</span>
            </div>
            <Preview draft={SAMPLE} />
          </div>
        </div>
      </section>

      {/* how it works */}
      <section id="how" className="relative mx-auto max-w-5xl scroll-mt-24 px-6 py-32">
        <p className="text-[var(--text-micro)] font-medium uppercase tracking-[0.14em] text-[#fb923c]">How it works</p>
        <h2 className="mt-2 max-w-xl text-[var(--text-title)] font-semibold leading-tight tracking-[-0.01em] text-white">
          Three steps, no account
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {STEPS.map(({ n, title, desc }) => (
            <div key={n} className="rounded-[var(--radius-l)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-1)] p-7">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgb(251_146_60/.35)] font-mono text-[var(--text-micro)] text-[#fb923c]">
                {n}
              </span>
              <h3 className="mt-5 text-[var(--text-subheading)] font-medium text-white">{title}</h3>
              <p className="mt-2 text-[var(--text-meta)] leading-relaxed text-[var(--color-text-muted)]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* open source */}
      <section id="oss" className="relative scroll-mt-24 overflow-hidden border-t border-[var(--color-border-subtle)] py-32">
        <div className="mx-auto flex max-w-5xl flex-col items-center px-6 text-center">
          <img src="/favicon.svg" alt="" className="h-9 w-9" />
          <h2 className="mt-5 max-w-2xl text-[var(--text-title)] font-semibold leading-tight tracking-[-0.01em] text-white">
            Free and open source, like Fluxer itself
          </h2>
          <p className="mt-4 max-w-xl text-[var(--text-meta)] leading-relaxed text-[var(--color-text-muted)]">
            fluhook is AGPL-3.0. Read the code, run it yourself, open an issue or send a pull request.
          </p>
          <div className="mt-7">
            <SpecularButton
              size="md"
              radius={12}
              tint="#fb923c"
              tintOpacity={0.2}
              textColor="#ffffff"
              lineColor="#fdba74"
              baseColor="#7c2d12"
              intensity={0.9}
              idleIntensity={0.35}
              autoAnimate
              followMouse
              proximity={250}
              onClick={() => window.open('https://github.com/horizzon3507/fluhook', '_blank', 'noopener')}
            >
              horizzon3507/fluhook
            </SpecularButton>
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="relative overflow-hidden border-t border-[var(--color-border-subtle)] bg-[#0a0908]">
        <svg className="pointer-events-none absolute inset-x-0 top-0 h-10 w-full" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 20 Q 75 4, 150 20 T 300 20 T 450 20 T 600 20 T 750 20 T 900 20 T 1050 20 T 1200 20"
            fill="none"
            stroke="#fb923c"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="90 210"
            className="footer-swell"
          />
        </svg>
        <div className="relative mx-auto max-w-6xl px-6 pb-10 pt-20">
          <div className="flex flex-wrap items-end justify-between gap-10">
            <div>
              <p className="select-none text-[clamp(3.5rem,10vw,7rem)] font-semibold leading-none tracking-[-0.04em] text-white">
                <BlurText
                  text="fluhook"
                  effect="blur"
                  animateBy="letters"
                  direction="bottom"
                  trigger="view"
                  delay={60}
                  stepDuration={0.3}
                  blur={8}
                  distance={16}
                />
              </p>
              <p className="mt-4 max-w-sm text-[var(--text-meta)] leading-relaxed text-white/60">
                Compose rich webhook messages for Fluxer, exactly as they will land.
              </p>
            </div>
            <div className="flex gap-16 text-[var(--text-meta)]">
              <div className="flex flex-col gap-2.5">
                <p className="mb-1 text-[var(--text-micro)] font-medium uppercase tracking-[0.14em] text-[#fb923c]">Project</p>
                <a className="text-white/70 transition-colors duration-150 hover:text-white" href="https://github.com/horizzon3507/fluhook" target="_blank" rel="noreferrer noopener">GitHub</a>
                <a className="text-white/70 transition-colors duration-150 hover:text-white" href="https://github.com/horizzon3507/fluhook/issues" target="_blank" rel="noreferrer noopener">Issues</a>
                <a className="text-white/70 transition-colors duration-150 hover:text-white" href="https://github.com/horizzon3507/fluhook/blob/main/CHANGELOG.md" target="_blank" rel="noreferrer noopener">Changelog</a>
              </div>
              <div className="flex flex-col gap-2.5">
                <p className="mb-1 text-[var(--text-micro)] font-medium uppercase tracking-[0.14em] text-[#fb923c]">Built with</p>
                <a className="text-white/70 transition-colors duration-150 hover:text-white" href="https://reactbits.dev" target="_blank" rel="noreferrer noopener">React Bits</a>
                <a className="text-white/70 transition-colors duration-150 hover:text-white" href="https://fluxer.com" target="_blank" rel="noreferrer noopener">Fluxer</a>
              </div>
            </div>
          </div>
          <div className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-6">
            <p className="text-[var(--text-micro)] text-[var(--color-text-faint)]">
              fluhook is free and open source under the AGPL licence, like Fluxer itself.
            </p>
            <p className="text-[var(--text-micro)] text-[var(--color-text-faint)]">Not affiliated with Fluxer.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  if (window.location.pathname.startsWith('/app')) return <AppPage />
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  )
}
