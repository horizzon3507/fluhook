import { useLandingMotion } from './useLandingMotion'
import { memo, useLayoutEffect, useMemo, useRef, useState, type SetStateAction } from 'react'
import { PillGroup } from './PillGroup'
import type { AttachmentState, MessageState, PreviewTheme } from '../types'
import { Preview, themeOptions } from './Preview'
import { IconCheck, MessageIcon, PayloadIcon, IconPlus, IconMenu2, IconX, IconArrowUpRight, IconArrowUp, IconLink, IconHash, IconArrowRight } from '../DuoIcons'
import { JsonPanel } from './JsonPanel'
import { buildPayload, createEmbed, emptyMessage } from '../lib/payload'
import { encodeShareState, shareHash } from '../lib/shareLink'
import { Footer } from './Footer'
import LogoMark from './LogoMark'
import { HalftoneSky } from './HalftoneSky'
import { Ocean } from './Ocean'
import { useChoiceKeys } from './useChoiceKeys'
import { MessageCanvas } from './MessageCanvas'
import { SendOptions } from './SendOptions'
import { ThemeButton, useEditorTheme } from './ThemeButton'
import { useMessageEditor } from './useMessageEditor'
import './composer.css'
import './landing.css'

const ThemePreview = memo(Preview)

const templates = [
  { name: 'Anúncio', content: 'Tem novidade no servidor!', title: 'Novidades da semana', description: 'Abrimos o canal #projetos. Mostre o que você está criando e peça feedback da comunidade.', color: '#009489' },
  { name: 'Boas-vindas', content: 'Boas-vindas à comunidade!', title: 'Por onde começar', description: 'Leia as regras do servidor e conte um pouco sobre você no canal #apresentações.', color: '#57a773' },
  { name: 'Evento', content: 'Vamos nos reunir no canal de voz!', title: 'Encontro da comunidade', description: 'Sexta, às 19h, no canal Geral. Traga perguntas ou um projeto que queira mostrar ao grupo.', color: '#b87d27' },
  { name: 'Status', content: 'Estamos investigando uma instabilidade.', title: 'Envio de arquivos indisponível', description: 'As mensagens de texto continuam funcionando. Publicaremos a próxima atualização às 15h.', color: '#bd604e' },
]

function createDraft({ content, title, description, color }: typeof templates[number]): MessageState {
  return { ...emptyMessage(), content, embeds: [{ ...createEmbed(), title, description, color }] }
}

const Envelopes = memo(function Envelopes() {
  return (
    <div className="envelopes" aria-hidden="true">
      <svg width="0" height="0">
        <defs>
          <linearGradient id="glass" x2=".35" y2="1">
            <stop stopColor="var(--text-copy)" />
            <stop offset=".5" stopColor="var(--indigo-5)" />
            <stop offset="1" stopColor="var(--indigo-9)" />
          </linearGradient>
          <linearGradient id="edge" x2="1" y2=".5">
            <stop stopColor="var(--indigo-7)" />
            <stop offset=".42" stopColor="var(--text-accent)" />
            <stop offset="1" stopColor="var(--indigo-10)" />
          </linearGradient>
          <linearGradient id="flap" x2=".25" y2="1">
            <stop stopColor="var(--text-strong)" />
            <stop offset=".12" stopColor="var(--text-accent)" />
            <stop offset=".86" stopColor="var(--indigo-6)" />
            <stop offset="1" stopColor="var(--indigo-8)" />
          </linearGradient>
          <symbol id="envelope" viewBox="0 0 240 184">
            <g strokeLinejoin="round">
              <rect x="7" y="12" width="226" height="164" rx="22" fill="url(#edge)" />
              <rect x="4" y="5" width="226" height="163" rx="20" fill="url(#glass)" stroke="var(--indigo-7)" strokeWidth="2" />
              <path d="M10 159 103 76Q117 64 131 76L224 159Q218 167 210 167H24Q15 167 10 159Z" fill="url(#glass)" stroke="var(--text-accent)" />
              <path d="M8 26 102 109Q117 122 132 109L226 26" fill="var(--indigo-10)" opacity=".28" />
              <path d="M8 17Q12 6 24 6H210Q221 6 226 17L131 101Q117 113 103 101Z" fill="url(#flap)" stroke="var(--text-copy)" strokeWidth="2" />
              <rect x="7" y="8" width="220" height="157" rx="18" stroke="white" strokeOpacity=".54" fill="none" />
            </g>
          </symbol>
        </defs>
      </svg>
      {[1, 2, 3, 4, 5, 6, 7].map(id => (
        <div className={`letter letter-${id}`} key={id}>
          <svg viewBox="0 0 240 184"><use href="#envelope" /></svg>
        </div>
      ))}
    </div>
  )
})

const questions = [
  ['Posso testar sem configurar um webhook?', 'Sim. Escolha um modelo, altere a mensagem e confira o JSON. Você só precisa da URL para enviar ao canal.'],
  ['Posso compartilhar o código exportado?', 'Os exemplos desta página não incluem credenciais. Depois de preencher o ID e o token, remova esses dados antes de compartilhar o código.'],
  ['Onde encontro a URL do webhook?', 'Nas configurações do canal no Fluxer, crie um webhook e copie a URL. Cole no campo de destino do editor.'],
  ['Preciso instalar alguma coisa?', 'Não. Você monta a mensagem no navegador e envia direto para o Fluxer.'],
  ['O que vai no link vivo?', 'O link contém a mensagem, os anexos e a URL do webhook, incluindo o token. Quem receber o link poderá enviar mensagens. Compartilhe apenas com pessoas de confiança. Arquivos grandes podem deixar o link longo demais para alguns aplicativos.'],
  ['Posso usar o nome e a foto do webhook?', 'Sim. Ao colar a URL no editor, o fluhook tenta carregar os dois. Preencha apenas o campo que quiser substituir. Apague o valor para voltar ao original.'],
  ['Posso enviar imagens e arquivos?', 'Sim. Use Anexo para enviar arquivos. Imagem, Miniatura e o ícone ao lado do rodapé aceitam links e arquivos. Para usar o ícone, escreva também o texto do rodapé.'],
]

function NavLinks() {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const container = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  return (
    <div className="nav-menu" ref={container}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          trigger.current?.focus()
        }
      }}>
      <button className="nav-toggle" ref={trigger} aria-label="Menu" aria-controls="nav-links"
        aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <IconX size={20} /> : <IconMenu2 size={20} />}
      </button>
      <PillGroup className="nav-links" id="nav-links" onClick={() => setOpen(false)}>
        <a href="#modelos">Modelos</a>
        <a href="#temas">Temas</a>
        <a href="#codigo">Código</a>
        <a href="#faq-title">Dúvidas</a>
      </PillGroup>
    </div>
  )
}

function QuestionList() {
  const [active, setActive] = useState<number | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const navigate = useChoiceKeys(questions.map(([question]) => question))

  useLayoutEffect(() => {
    const root = list.current!
    const buttons = Array.from(root.querySelectorAll('button'))
    const answers = Array.from(root.querySelectorAll('p'))
    // Reserve the tallest answer even when all questions are closed.
    const observer = new ResizeObserver(() => {
      const headers = buttons.reduce((sum, button) => sum + button.getBoundingClientRect().height, 0)
      const tallest = Math.max(...answers.map(answer => answer.offsetHeight))
      root.style.height = `${Math.ceil(headers) + tallest}px`
    })
    for (const item of [...buttons, ...answers]) observer.observe(item)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="faq-list" ref={list} onKeyDown={navigate}>
      {questions.map(([question, answer], index) => (
        <div key={question}>
          <button aria-expanded={active === index} aria-controls={`answer-${index}`}
            onClick={() => setActive(active === index ? null : index)}>
            {question} <IconPlus size={26} />
          </button>
          <div className="faq-answer" id={`answer-${index}`} inert={active !== index}>
            <div><p>{answer}</p></div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Landing({ enter, fixture }: { fixture?: { message: MessageState; attachments: AttachmentState[] }; enter: (url: string) => Promise<void> }) {
  useLandingMotion()
  const [active, setActive] = useState(0)
  const chooseTemplate = useChoiceKeys(templates.map(t => t.name), setActive)
  const [drafts, setDrafts] = useState(() => templates.map(template => fixture ?? ({
    message: createDraft(template), attachments: [] as AttachmentState[],
  })))
  const theme = useEditorTheme()
  const [mediaError, setMediaError] = useState('')
  const [showJson, setShowJson] = useState(false)
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>('dark')
  const chooseTheme = useChoiceKeys(themeOptions.map(option => option.label), index => setPreviewTheme(themeOptions[index].value))
  const [opening, setOpening] = useState(false)
  const [failed, setFailed] = useState(false)
  const [notice, setNotice] = useState('')
  const [manualLink, setManualLink] = useState('')
  const { message, attachments } = drafts[active]
  function changeDraft<K extends 'message' | 'attachments'>(key: K, action: SetStateAction<typeof drafts[number][K]>) {
    setDrafts(current => current.map((draft, index) => index === active
      ? { ...draft, [key]: typeof action === 'function' ? action(draft[key]) : action }
      : draft))
  }
  const { filePicker, identityFields, canvasProps, avatarBusy, attachmentSources, update } = useMessageEditor(
    message, attachments, next => changeDraft('message', next), next => changeDraft('attachments', next), setMediaError,
  )
  const { json, issues } = useMemo(() => buildPayload(message, attachments), [message, attachments])

  useLayoutEffect(() => {
    setMediaError('')
    setNotice('')
    setManualLink('')
  }, [message, attachments, previewTheme])

  async function draftLink() {
    const encoded = await encodeShareState(message, attachments, previewTheme)
    return new URL(`/app${shareHash(encoded)}`, window.location.origin).href
  }

  async function copyDraft() {
    let link = ''
    try {
      link = await draftLink()
      await navigator.clipboard.writeText(link)
      setManualLink('')
      setNotice('Link copiado com a mensagem e os anexos.')
    } catch {
      setManualLink(link)
      setNotice(link ? 'Selecione o link e copie manualmente.' : 'Não foi possível gerar o link.')
    }
  }

  async function openEditor() {
    setOpening(true)
    setFailed(false)
    try {
      const encoded = await encodeShareState(message, attachments, previewTheme)
      await enter(`/app${shareHash(encoded)}`)
    } catch {
      setFailed(true)
      setOpening(false)
    }
  }

  return (
    <main className="home" id="topo">
      <a className="landing-skip-link" href="#modelos">Pular para os modelos</a>
      <div className="landing-frame">
        <div className="hero-frame">
          <HalftoneSky />
          <nav aria-label="Navegação principal" className="home-nav">
            <a className="landing-brand" href="#topo"><span className="brand-mark"><LogoMark /></span>fluhook</a>
            <NavLinks />
            <button className="nav-editor" disabled={opening || avatarBusy} onClick={openEditor}>
              {opening ? 'Abrindo…' : 'Abrir editor'} <IconArrowUpRight size={18} />
            </button>
          </nav>
          <header className="home-intro">
            <Ocean />
            <h1><span><b>Dê</b> <b>voz</b> <b>à</b> <b>sua</b></span> <span>comunidade.</span></h1>
            <p>Crie, visualize e envie mensagens por webhook no Fluxer.</p>
          </header>
        </div>
        <section id="modelos" tabIndex={-1} className={showJson ? 'paper-section with-json' : 'paper-section'} aria-label="Prévia editável da mensagem">
          <h2>Do rascunho ao <em>chat.</em></h2>
          <p>Edite o texto, arraste os campos e escolha a cor pela borda do embed.</p>
          <span className="sr-only" id="model-help">Use as setas para trocar o modelo ou digite o nome.</span>
          <PillGroup className="examples" role="group" aria-label="Modelos" aria-describedby="model-help" onKeyDown={chooseTemplate}>
            {templates.map(({ name }, index) => (
              <button key={name} tabIndex={active === index ? 0 : -1} aria-pressed={index === active} onClick={() => setActive(index)}>{name}</button>
            ))}
          </PillGroup>
          <div className="demo">
            <div className="demo-bar">
              <strong><IconHash size={20} /> anúncios</strong>
              <button aria-expanded={showJson} aria-controls="payload" onClick={() => setShowJson(!showJson)}>
                <PayloadIcon size={18} /> {showJson ? 'Ocultar JSON' : 'Ver JSON'}
              </button>
            </div>
            {filePicker}
            <div className="demo-body">
              <div className="demo-editor" key={active} data-editor-theme={theme.editorTheme}>
                <div className="canvas-composer editor-column">
                  <MessageCanvas message={message} issues={issues} {...canvasProps} />
                  {mediaError && <p role="alert">{mediaError}</p>}
                  <div className="panel target-panel">{identityFields}</div>
                  <SendOptions message={message} update={update} />
                </div>
              </div>
              <div id="payload" hidden={!showJson}>
                <h2>JSON do modelo</h2>
                {showJson && <pre role="region" aria-label="JSON do modelo" tabIndex={0}>{json}</pre>}
              </div>
            </div>
            <div className="demo-actions">
              <ThemeButton {...theme} />
              <button className="draft-copy" onClick={copyDraft} disabled={opening || avatarBusy}>
                <IconLink size={18} /> Copiar link
              </button>
              <button disabled={opening || avatarBusy} onClick={openEditor}>{opening ? 'Abrindo…' : 'Continuar no editor'} <IconArrowRight size={17} /></button>
            </div>
          </div>
          <div className="draft-feedback">
            <div className="draft-notice" role="status">{notice}</div>
            {manualLink && <input className="draft-link" aria-label="Link do rascunho" value={manualLink} readOnly onFocus={event => event.target.select()} />}
            {failed && <p role="alert">Não foi possível abrir o editor. Tente novamente.</p>}
          </div>
        </section>
        <section className="theme-demo" id="temas" tabIndex={-1} aria-labelledby="theme-title">
          <div className="theme-controls">
            <h2 id="theme-title">Como fica<br /><em>no Fluxer?</em></h2>
            <p>Compare a mesma mensagem nos quatro temas do chat.</p>
            <div className="theme-samples" role="group" aria-label="Temas do Fluxer" onKeyDown={chooseTheme}>
              {themeOptions.map(({ value, label }) => (
                <button key={value} className={`preview-theme-${value}`} aria-pressed={previewTheme === value}
                  tabIndex={previewTheme === value ? 0 : -1} onClick={() => setPreviewTheme(value)}>
                  <span className="theme-sample" aria-hidden="true">
                    <IconCheck size={19} />
                  </span>
                  {label}
                </button>
              ))}
            </div>
            <a href="#modelos"><MessageIcon size={20} /> Ajustar mensagem</a>
          </div>
          <div className="theme-stage">
            <ThemePreview resizable message={message} attachments={attachments} theme={previewTheme} onThemeChange={setPreviewTheme} />
          </div>
        </section>
        <section className="export-demo paper-section" id="codigo" tabIndex={-1} aria-labelledby="code-title">
          <div>
            <h2 id="code-title">Sua mensagem <em>em código.</em></h2>
            <p>Copie o JSON de {templates[active].name.toLowerCase()} ou escolha uma biblioteca para gerar o código do seu bot.</p>
            <p>Substitua o ID e o token pelos do seu webhook. Para enviar pelo navegador, continue no editor.</p>
            <a href="#modelos">Editar mensagem <IconArrowUp size={17} /></a>
          </div>
          <JsonPanel json={json} webhookUrl="" wait={message.wait} hasAttachments={attachments.length > 0} attachmentSources={attachmentSources} />
        </section>
        <section className="questions" aria-labelledby="faq-title">
          <h2 id="faq-title" tabIndex={-1}>Perguntas <em>frequentes.</em></h2>
          <QuestionList />
        </section>
        <div className="home-end paper-section">
          <Envelopes />
          <h2>Do editor para o <em>Fluxer.</em></h2>
          <button disabled={opening || avatarBusy} onClick={openEditor}>Abrir o editor <IconArrowUpRight size={20} /></button>
        </div>
      </div>
      <Footer homeHref="#topo" />
    </main>
  )
}
