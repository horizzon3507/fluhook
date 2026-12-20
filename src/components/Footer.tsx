import LogoMark from './LogoMark'

export function Footer({ homeHref }: { homeHref: string }) {
  return (
    <footer className="home-footer">
      <a className="landing-brand" href={homeHref} aria-label="fluhook, voltar ao topo">
        <span className="brand-mark"><LogoMark /></span>
        fluhook
      </a>
      <a href="#modelos">Modelos</a>
      <a href="#faq-title">Perguntas frequentes</a>
      <a href="https://docs.fluxer.com/http-api/webhooks/">Documentação do Fluxer</a>
      <a href="https://github.com/horizzon3507/fluhook">GitHub</a>
      <a href="https://github.com/horizzon3507/fluhook/blob/main/LICENSE">AGPL-3.0</a>
      <p>© 2026 fluhook. Feito para a comunidade Fluxer.</p>
    </footer>
  )
}
