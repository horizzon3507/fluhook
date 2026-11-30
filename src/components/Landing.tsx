import { ArrowRight, Braces, Eye, FileUp, ShieldCheck } from 'lucide-react'
import LogoMark from './LogoMark'
import { composerHref } from '../lib/routes'

const features = [
  {
    category: 'composição',
    icon: Eye,
    title: 'Preview antes do envio',
    text: 'Veja texto, embeds, menções e anexos em uma prévia próxima do chat antes de publicar.',
  },
  {
    category: 'validação',
    icon: Braces,
    title: 'Payload sem surpresa',
    text: 'O JSON acompanha cada edição e a validação local aponta limites, conflitos e campos inválidos.',
  },
  {
    category: 'entrega',
    icon: FileUp,
    title: 'Envio multipart real',
    text: 'Arquivos, threads, posts de fórum e tags entram no formato esperado pela API do Fluxer.',
  },
]

const steps = [
  {
    number: '01',
    title: 'Conectar',
    text: 'Cole a URL do webhook e escolha thread, post de fórum ou canal de destino.',
  },
  {
    number: '02',
    title: 'Compor',
    text: 'Monte a mensagem, anexe arquivos e confira o preview junto do payload.',
  },
  {
    number: '03',
    title: 'Enviar',
    text: 'Envie direto do navegador ou copie o JSON para usar em outra automação.',
  },
]

export default function Landing() {
  return (
    <main className="landing-shell">
      <nav className="landing-nav" aria-label="Navegação principal">
        <a className="landing-brand" href="#" aria-label="fluhook">
          <span className="brand-mark"><LogoMark /></span>
          <span>fluhook</span>
        </a>
        <div className="landing-nav-links">
          <a href="https://docs.fluxer.com/http-api/webhooks/" target="_blank" rel="noreferrer">docs do Fluxer</a>
          <a href="https://github.com/horizzon3507/fluhook" target="_blank" rel="noreferrer">código no GitHub</a>
          <a className="landing-nav-cta" href={composerHref()}>abrir composer</a>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-copy">
          <h1>Webhooks claros antes mesmo de chegar ao Fluxer.</h1>
          <p>
            Componha mensagens, embeds e anexos com preview fiel, valide o payload localmente e envie direto para a instância — sem backend e sem adivinhação.
          </p>
          <div className="landing-actions">
            <a className="landing-primary" href={composerHref()}>
              Abrir composer <ArrowRight size={17} />
            </a>
            <a className="landing-secondary" href="https://docs.fluxer.com/http-api/webhooks/" target="_blank" rel="noreferrer">
              ler a referência da API
            </a>
          </div>
          <div className="landing-trust">
            <ShieldCheck size={15} />
            <span>O token do webhook não fica salvo no rascunho.</span>
          </div>
        </div>

        <div className="landing-preview" aria-label="Exemplo visual de mensagem">
          <div className="landing-preview-topbar">
            <span>#deploys</span>
            <small>preview ao vivo</small>
          </div>
          <div className="landing-message-card">
            <div className="landing-avatar">f</div>
            <div className="landing-message-content">
              <div className="landing-message-meta">
                <strong>fluhook</strong>
                <span>APP</span>
                <time>agora</time>
              </div>
              <p>deploy concluído em <strong>produção</strong></p>
              <div className="landing-embed">
                <strong>Release 0.1.0-alpha</strong>
                <span>Validação limpa, assets gerados e webhook pronto para envio.</span>
                <div>
                  <b>ambiente</b>
                  <b>duração</b>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-features" aria-labelledby="features-title">
        <div className="landing-section-heading">
          <h2 id="features-title">Três partes do mesmo envio</h2>
          <p>Cada etapa fica visível antes da mensagem sair do navegador.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <article className="feature-card" key={feature.title}>
                <div className="feature-card-top">
                  <span className="feature-category">{feature.category}</span>
                  <Icon size={18} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="landing-flow" aria-labelledby="flow-title">
        <div className="landing-section-heading">
          <h2 id="flow-title">Do rascunho ao Fluxer</h2>
          <p>O caminho é curto porque não existe servidor intermediário.</p>
        </div>
        <ol>
          {steps.map((step) => (
            <li key={step.number}>
              <span>{step.number}</span>
              <div>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-final">
        <span className="final-meta">open source · AGPL-3.0</span>
        <h2>Pronto para montar o próximo webhook?</h2>
        <a className="landing-primary" href={composerHref()}>
          Abrir composer <ArrowRight size={17} />
        </a>
      </section>

      <footer className="landing-footer">
        <a className="landing-brand" href="#" aria-label="fluhook">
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
    </main>
  )
}
