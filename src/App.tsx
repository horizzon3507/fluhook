import BlurText from './components/bits/BlurText'
import PillNav from './components/bits/PillNav'
import Lightfall from './components/bits/Lightfall'
import { I18nProvider, useT } from './lib/i18n'

function Shell() {
  const t = useT()
  return (
    <div className="relative flex min-h-screen items-center justify-center">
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
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
        <Lightfall
          colors={['#fdba74', '#fb923c', '#fef3c7']}
          backgroundColor="#2a170a"
          speed={0.3}
          streakCount={3}
          streakWidth={0.8}
          density={0.5}
          twinkle={0.3}
          backgroundGlow={0.15}
          headGlow={0.6}
          bloom={0.35}
          mouseInteraction
          holdToWarp
          intro
          style={{ width: '100%', height: '100%' }}
        />
      </div>
      <div className="flex flex-col items-center gap-5 px-6 text-center">
        <img src="/favicon.svg" alt="" className="h-10 w-10" />
        <h1 className="max-w-3xl text-[clamp(2.2rem,1.4rem+3.4vw,4rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[var(--color-text-strong)]">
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
        <p className="max-w-xl text-[var(--text-lead)] leading-relaxed text-[var(--color-text-muted)]">
          {t('hero.tagline')}
        </p>
      </div>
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
