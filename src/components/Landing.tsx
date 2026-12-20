import { useState } from 'react'
import { IconArrowRight } from '@tabler/icons-react'
import { buildPayload, createEmbed, emptyMessage } from '../lib/payload'
import { encodeShareState, shareHash } from '../lib/shareLink'
import { Footer } from './Footer'
import LogoMark from './LogoMark'
import './landing.css'

const templates = [
  { name: 'Anúncio', content: 'Tem novidade no servidor!', title: 'Novidades da semana', description: 'Abrimos o canal #projetos. Mostre o que você está criando e peça feedback da comunidade.', color: '#6777f2' },
  { name: 'Boas-vindas', content: 'Boas-vindas à comunidade!', title: 'Por onde começar', description: 'Leia as regras do servidor e conte um pouco sobre você no canal #apresentações.', color: '#57a773' },
  { name: 'Evento', content: 'Vamos nos reunir no canal de voz!', title: 'Encontro da comunidade', description: 'Sexta, às 19h, no canal Geral. Traga perguntas ou um projeto que queira mostrar ao grupo.', color: '#b87d27' },
  { name: 'Status', content: 'Estamos investigando uma instabilidade.', title: 'Envio de arquivos indisponível', description: 'As mensagens de texto continuam funcionando. Publicaremos a próxima atualização às 15h.', color: '#bd604e' },
]

function createDraft({ content, title, description, color }: typeof templates[number]) {
  return { ...emptyMessage(), username: 'fluhook', content, embeds: [{ ...createEmbed(), title, description, color }] }
}

const questions = [
  ['Onde encontro a URL do webhook?', 'Nas configurações do canal no Fluxer, crie um webhook e copie a URL. Cole no campo de destino do editor.'],
  ['Preciso instalar alguma coisa?', 'Não. Você monta a mensagem no navegador e envia direto para o Fluxer.'],
  ['Onde ficam meus rascunhos?', 'Os rascunhos salvos no editor ficam criptografados neste navegador.'],
  ['Posso enviar imagens e arquivos?', 'Sim. No editor, anexe arquivos à mensagem ou inclua imagens no embed.'],
]

export default function Landing() {
  const [active, setActive] = useState(0)
  const [drafts, setDrafts] = useState(() => templates.map(createDraft))
  const [showJson, setShowJson] = useState(false)
  const [opening, setOpening] = useState(false)
  const [failed, setFailed] = useState(false)
  const message = drafts[active]
  const embed = message.embeds[0]

  function edit(field: 'title' | 'description' | 'color', value: string) {
    const next = drafts.slice()
    next[active] = { ...message, embeds: [{ ...embed, [field]: value }] }
    setDrafts(next)
  }

  async function openEditor() {
    setOpening(true)
    setFailed(false)
    try {
      const encoded = await encodeShareState(message, [], 'dark')
      window.location.assign(`/app${shareHash(encoded)}`)
    } catch {
      setFailed(true)
      setOpening(false)
    }
  }

  return (
    <main className="home" id="topo">
      <a className="landing-skip-link" href="#modelos">Pular para os modelos</a>
      <nav aria-label="Navegação principal" className="home-nav">
        <a className="landing-brand" href="#topo"><span className="brand-mark"><LogoMark /></span>fluhook</a>
        <a href="#modelos">Modelos</a>
        <a href="https://github.com/horizzon3507/fluhook">GitHub</a>
        <button disabled={opening} onClick={openEditor}>Abrir editor</button>
      </nav>
      <header className="home-intro">
        <h1>Seu próximo anúncio<br />no Fluxer começa aqui.</h1>
        <p>Crie embeds, confira a prévia e envie pelo seu webhook.</p>
      </header>
      <section id="modelos" className={showJson ? 'with-json' : undefined} aria-label="Prévia editável da mensagem">
        <div className="examples" role="group" aria-label="Modelos">
          {templates.map(({ name }, index) => (
            <button key={name} aria-pressed={index === active} onClick={() => setActive(index)}>{name}</button>
          ))}
        </div>
        <div className="demo">
          <div className="demo-bar">
            <strong># anúncios</strong>
            <button aria-expanded={showJson} aria-controls="payload" onClick={() => setShowJson(!showJson)}>
              {showJson ? 'Ocultar JSON' : 'Ver JSON'}
            </button>
          </div>
          <div className="demo-body">
            <div className="example-message">
              <span className="brand-mark"><LogoMark /></span>
              <div>
                <strong>fluhook</strong> <small>APP</small> <span>agora</span>
                <p>{message.content}</p>
                <span className="edit-hint">Edite o título e a descrição</span>
                <div className="example-embed" style={{ borderColor: embed.color }}>
                  <input aria-label="Título do destaque" placeholder="Título" maxLength={256} value={embed.title} onChange={e => edit('title', e.target.value)} />
                  <textarea aria-label="Descrição do destaque" placeholder="Descrição" rows={3} maxLength={4096} value={embed.description} onChange={e => edit('description', e.target.value)} />
                </div>
              </div>
            </div>
            <div id="payload" hidden={!showJson}>
              <h2>Edite a mensagem. O JSON acompanha.</h2>
              {showJson && <pre tabIndex={0}>{buildPayload(message).json}</pre>}
            </div>
          </div>
          <div className="demo-actions">
            <label><input type="color" value={embed.color} onChange={e => edit('color', e.target.value)} /> Cor do embed</label>
            <button disabled={opening} onClick={openEditor}>{opening ? 'Abrindo…' : 'Continuar no editor'} <IconArrowRight size={17} /></button>
          </div>
        </div>
        {failed && <p role="alert">Não foi possível abrir o editor. Tente novamente.</p>}
      </section>
      <section className="questions" aria-labelledby="faq-title">
        <h2 id="faq-title">Perguntas frequentes</h2>
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
      <div className="home-end">
        <h2>Leve sua mensagem para o Fluxer.</h2>
        <button disabled={opening} onClick={openEditor}>Abrir no editor</button>
      </div>
      <Footer homeHref="#topo" />
    </main>
  )
}
