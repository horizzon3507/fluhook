import { animateFavicon } from './favicon'
import { lazy, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

const Screen = import.meta.env.DEV && new URLSearchParams(location.search).has('data')
  ? lazy(() => import('./BreakUI'))
  : App

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Screen />
  </StrictMode>,
)

animateFavicon()
