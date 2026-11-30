import { useEffect, useState } from 'react'
import Composer from './Composer'
import Landing from './components/Landing'

const routeFromHash = () => window.location.hash.replace(/^#\/?/, '').startsWith('composer') ? 'composer' : 'landing'

export default function App() {
  const [route, setRoute] = useState(routeFromHash)

  useEffect(() => {
    const syncRoute = () => setRoute(routeFromHash())
    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [route])

  return route === 'composer' ? <Composer /> : <Landing />
}
