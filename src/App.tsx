import BlurText from './components/bits/BlurText'
import Beams from './components/bits/Beams'
import PillNav from './components/bits/PillNav'
import SpotlightCard from './components/bits/SpotlightCard'
import { I18nProvider, useT } from './lib/i18n'

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function LayersIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
      <path d="m12 3 9 5-9 5-9-5 9-5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m3 12.5 9 5 9-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m3 17 9 5 9-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" opacity=".55" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
      <path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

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
            { label: 'Compose', href: '#compose' },
            { label: 'Preview', href: '#preview' },
            { label: 'Send', href: '#send' },
            { label: 'GitHub', href: 'https://github.com/horizzon3507/fluhook' },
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
          <Beams
            color="#fb923c"
            beamWidth={140}
            rotation={30}
            speed={1}
            glow={0.6}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
        <div className="relative flex flex-col items-center gap-5 px-6 text-center">
          <img src="/favicon.svg" alt="" className="h-10 w-10" />
          <h1 className="max-w-3xl text-[clamp(2.2rem,1.4rem+3.4vw,4rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-white">
            <BlurText
              key={t('hero.title')}
              text={t('hero.title')}
              effect="blur"
              animateBy="words"
              direction="bottom"
              staggerFrom="start"
              trigger="view"
              delay={200}
              stepDuration={0.35}
              blur={10}
              distance={20}
            />
          </h1>
          <p className="max-w-xl text-[var(--text-lead)] leading-relaxed text-white/70">
            {t('hero.tagline')}
          </p>
        </div>
        <div className="absolute bottom-8 flex flex-col items-center gap-2 text-white/40" aria-hidden="true">
          <svg viewBox="0 0 16 16" className="h-4 w-4 animate-bounce" fill="none">
            <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </section>

      {/* features */}
      <section className="relative mx-auto max-w-5xl px-6 py-24">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: <EyeIcon />, label: t('hero.live') },
            { icon: <LayersIcon />, label: t('hero.multi') },
            { icon: <ShieldIcon />, label: t('hero.tracking') },
          ].map(({ icon, label }) => (
            <SpotlightCard
              key={label}
              spotlightColor="rgb(251 146 60 / .12)"
              className="rounded-[var(--radius-l)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-1)] p-6"
            >
              <div className="text-[#fb923c]">{icon}</div>
              <h3 className="mt-4 text-[var(--text-subheading)] font-medium text-white">{label}</h3>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-[var(--color-border-subtle)] py-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-6 text-center">
          <img src="/favicon.svg" alt="" className="h-6 w-6 opacity-70" />
          <p className="text-[var(--text-micro)] text-[var(--color-text-faint)]">
            {t('footer.text', { agpl: 'AGPL', fluxer: 'Fluxer' })} {t('footer.disclaimer')}
          </p>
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
