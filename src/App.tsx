import BlurText from './components/bits/BlurText'
import MicroSlats from './components/bits/MicroSlats'
import { I18nProvider } from './lib/i18n'

function Shell() {
  return (
    <div className="relative flex min-h-screen items-center justify-center">
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
        <MicroSlats
          preset="swell"
          color="#2a170a"
          glintColor="#fdba74"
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
          style={{ width: '100%', height: '100%', opacity: 0.7 }}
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
