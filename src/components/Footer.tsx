import LogoMark from './LogoMark'
import { composerHref } from '../lib/routes'

interface FooterProps {
  homeHref: string
}

export function Footer({ homeHref }: FooterProps) {
  return (
    <footer className="landing-footer">
      <a className="landing-brand" href={homeHref} aria-label="fluhook">
        <span className="brand-mark"><LogoMark /></span>
        <span>fluhook</span>
      </a>
      <code>POST /v1/webhooks/:id/:token</code>
      <div className="landing-footer-links">
        <a href={composerHref()}>composer</a>
        <a href="https://docs.fluxer.com/http-api/webhooks/" target="_blank" rel="noreferrer">docs</a>
        <a href="https://github.com/horizzon3507/fluhook" target="_blank" rel="noreferrer">GitHub</a>
      </div>
    </footer>
  )
}
