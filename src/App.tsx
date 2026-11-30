import BlurText from './components/bits/BlurText'
import Lightfall from './components/bits/Lightfall'
import { I18nProvider } from './lib/i18n'

function Shell() {
  return (
    <div className="relative flex min-h-screen items-center justify-center">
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
      <div className="flex flex-col items-center gap-4 text-center">
        <img src="/favicon.svg" alt="" className="h-12 w-12" />
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-strong)]">
          <BlurText text="fluhook" animateBy="letters" direction="bottom" delay={50} stepDuration={0.3} />
        </h1>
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
