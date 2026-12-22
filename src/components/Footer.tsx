import { HalftoneSky } from './HalftoneSky'
import { Ocean } from './Ocean'
import { IconArrowUp, IconArrowUpRight } from '../DuoIcons'

const github = 'https://github.com/horizzon3507/fluhook'
const commit = import.meta.env.BUILD_COMMIT
const version = import.meta.env.PUBLIC_VERSION

export function Footer({ homeHref }: { homeHref: string }) {
  return (
    <footer className="home-footer">
      <div className="footer-deck">
        <div className="footer-name">
          <div className="footer-wordmark">
            <strong>fluhook</strong>
          </div>
          <div className="footer-line">
            <span>© 2026 <a href="https://hory.one">horyworks</a></span>
            <span className="footer-build">
              <a href={`${github}/blob/main/CHANGELOG.md`} aria-label={`Changelog da versão ${version}`}>{version}</a>
              <span aria-hidden="true">·</span>
              <a href={commit ? `${github}/commit/${commit}` : `${github}/commits/main/`} aria-label={commit ? `Commit ${commit.slice(0, 7)}` : 'Histórico de commits'}>
                {commit.slice(0, 7) || 'Commits'}
              </a>
            </span>
          </div>
        </div>
        <nav aria-label="Rodapé">
          <a href="#modelos">Modelos</a>
          <a href="#temas">Temas do Fluxer</a>
          <a href="#codigo">Exportar código</a>
          <a href="#faq-title">Perguntas frequentes</a>
          <a href="https://docs.fluxer.com/http-api/webhooks/">Documentação do Fluxer <IconArrowUpRight size={16} /></a>
          <a href={github}>GitHub <IconArrowUpRight size={16} /></a>
        </nav>
        <a className="to-top" href={homeHref} aria-label="Voltar ao topo"><IconArrowUp /></a>
      </div>
      <div className="seascape" aria-hidden="true">
        <HalftoneSky />
        <Ocean />
      </div>
      <p className="footer-caption">Feito para a comunidade do Fluxer.</p>
    </footer>
  )
}
