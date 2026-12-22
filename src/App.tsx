import { useRef, lazy, Suspense, useEffect, useState } from 'react'
import { isComposerRoute } from './lib/routes'

const loadComposer = () => import('./Composer')
const Composer = lazy(loadComposer)
const Landing = lazy(() => import('./components/Landing'))

export default function App() {
  const wave = useRef<HTMLDivElement>(null)
  async function enter(url: string) {
    const curtain = wave.current!
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
    const rise = animate && curtain.animate(
      [{ translate: '0 100%' }, { translate: '0 0' }],
      { duration: 380, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' },
    )
    try {
      await Promise.all([loadComposer(), rise && rise.finished])
      history.pushState(null, '', url)
      setRoute('composer')
    } finally {
      rise && rise.cancel()
      if (animate) curtain.animate([{ translate: '0 0' }, { translate: '0 -100%' }],
        { duration: 430, easing: 'cubic-bezier(.4,0,.2,1)' })
    }
  }
  const [route, setRoute] = useState(() => isComposerRoute() ? 'composer' : 'landing')

  useEffect(() => {
    const syncRoute = () => setRoute(isComposerRoute() ? 'composer' : 'landing')
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  useEffect(() => {
    document.title = route === 'composer' ? 'Editor — fluhook' : 'fluhook — Editor de webhooks para o Fluxer'
    window.scrollTo({ top: 0 })
  }, [route])

  return (
    <>
    <div ref={wave} className="route-wave" aria-hidden="true" />
    <Suspense fallback={<p className="sr-only" role="status">Carregando…</p>}>
      {route === 'composer' ? <Composer /> : <Landing enter={enter} />}
    </Suspense>
    </>
  )
}
