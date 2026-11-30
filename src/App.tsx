import { useEffect, useState } from 'react'
import Composer from './Composer'
import Landing from './components/Landing'
import { isComposerRoute } from './lib/routes'

export default function App() {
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
    window.scrollTo({ top: 0 })
  }, [route])

  return route === 'composer' ? <Composer /> : <Landing />
}
