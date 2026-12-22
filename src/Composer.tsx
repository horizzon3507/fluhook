import { useWebhookIdentity } from './lib/useWebhookIdentity'
import { useEffect, useMemo, useState } from 'react'
import { useMessageEditor } from './components/useMessageEditor'
import { ThemeButton, useEditorTheme } from './components/ThemeButton'
import { IconAlertTriangle, IconCheck, IconEraser, IconAttachment, IconPaperPlane, IconSend, IconBook, IconWorld, IconLink, WebhookIcon } from './DuoIcons'
import './components/composer.css'
import { FieldShell, TextInput } from './components/Field'
import { JsonPanel } from './components/JsonPanel'
import { SendOptions } from './components/SendOptions'
import { Dialog } from './components/Dialog'
import { Ocean } from './components/Ocean'
import LogoMark from './components/LogoMark'
import { MessageCanvas } from './components/MessageCanvas'
import { Preview } from './components/Preview'
import { ResizableWorkspace } from './components/ResizableWorkspace'
import {
  buildPayload,
  createSendBody,
  emptyMessage,
  initialMessage,
  normalizeWebhookUrl,
  webhookTargetIssue,
  withQuery,
} from './lib/payload'
import { landingHref } from './lib/routes'
import { loadLegacySecureDraft, storedAttachmentToFile } from './lib/legacyDraft'
import { absoluteShareUrl, decodeShareState, encodeShareState, shareHash } from './lib/shareLink'
import type { AttachmentState, MessageState, PreviewTheme } from './types'

type SendState =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'success'; status: number; detail: string }
  | { kind: 'error'; detail: string }

const previewThemeValues: PreviewTheme[] = ['light', 'dark', 'dark-legacy', 'midnight']
const validPreviewTheme = (theme: unknown): theme is PreviewTheme => typeof theme === 'string' && previewThemeValues.includes(theme as PreviewTheme)

export default function Composer({ fixture }: { fixture?: { message: MessageState; attachments: AttachmentState[]; previewTheme?: PreviewTheme } }) {
  const [initialSharedState] = useState(() => fixture ?? decodeShareState())
  const [message, setMessage] = useState<MessageState>(() => initialSharedState?.message ?? initialMessage())
  const [attachments, setAttachments] = useState<AttachmentState[]>(() => initialSharedState?.attachments ?? [])
  const [stateReady, setStateReady] = useState(() => Boolean(initialSharedState))
  const [sendState, setSendState] = useState<SendState>({ kind: 'idle' })
  const { editorTheme, toggleEditorTheme } = useEditorTheme()
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>(() => initialSharedState?.previewTheme ?? 'dark')
  const [shareUrl, setShareUrl] = useState('')
  const [copyFailed, setCopyFailed] = useState(false)
  const [shareCopied, setShareCopied] = useState(false)
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false)
  const { canvasProps, filePicker, attachmentSources, openFilePicker, update, avatarBusy, identityFields } =
    useMessageEditor(message, attachments, setMessage, setAttachments, detail => setSendState({ kind: 'error', detail }))
  const identity = useWebhookIdentity(message.webhookUrl)
  const previewMessage = {
    ...message,
    username: message.username.trim() || identity?.name || '',
    avatarUrl: message.avatarUrl.trim() || identity?.avatarUrl || '',
  }
  const built = useMemo(() => buildPayload(message, attachments), [message, attachments])
  const targetIssue = webhookTargetIssue(normalizeWebhookUrl(message.webhookUrl))
  const issues = [
    ...(targetIssue && message.webhookUrl.trim() ? [{ path: 'webhook_url', message: targetIssue }] : []),
    ...built.issues,
  ]
  const canvasIssues = built.issues
  const canSend = !avatarBusy && !targetIssue && canvasIssues.length === 0 && sendState.kind !== 'sending'

  useEffect(() => {
    if (initialSharedState) return
    let active = true
    void loadLegacySecureDraft()
      .then((draft) => {
        if (!active || !draft) return
        const workspace = draft.workspaces.find((item) => item.id === draft.activeWorkspaceId) ?? draft.workspaces[0]
        if (!workspace) return
        setMessage({ ...initialMessage(), ...workspace.message })
        setAttachments(workspace.attachments.map(storedAttachmentToFile))
        if (validPreviewTheme(draft.ui?.previewTheme)) setPreviewTheme(draft.ui.previewTheme)
      })
      .catch(() => {
        // Sem IndexedDB/WebCrypto o composer ainda abre normalmente.
      })
      .finally(() => {
        if (active) setStateReady(true)
      })
    return () => {
      active = false
    }
  }, [initialSharedState])

  useEffect(() => {
    const restoreSharedState = () => {
      const shared = decodeShareState()
      if (!shared) return
      setMessage(shared.message)
      setAttachments(shared.attachments)
      if (shared.previewTheme) setPreviewTheme(shared.previewTheme)
      setStateReady(true)
    }

    window.addEventListener('hashchange', restoreSharedState)
    return () => window.removeEventListener('hashchange', restoreSharedState)
  }, [])

  useEffect(() => {
    if (!stateReady) return
    let cancelled = false
    const timeout = window.setTimeout(() => {
      void encodeShareState(message, attachments, previewTheme)
        .then((encoded) => {
          if (cancelled) return
          const nextUrl = absoluteShareUrl(encoded)
          setShareUrl(nextUrl)
          setCopyFailed(false)
          setShareCopied(false)
          try {
            const nextHash = shareHash(encoded)
            if (!fixture && window.location.hash !== nextHash) window.history.replaceState(null, '', nextHash)
          } catch {
            // O botão de copiar ainda entrega o link quando o navegador limita o tamanho da URL.
          }
        })
        .catch(() => {
          // Um anexo sendo substituído não deve quebrar o composer.
        })
    }, 200)
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
    }
  }, [attachments, message, previewTheme, stateReady])

  useEffect(() => {
    setSendState((current) => current.kind === 'idle' ? current : { kind: 'idle' })
  }, [message, attachments])

  const copyShareLink = async () => {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopyFailed(false)
      setShareCopied(true)
      window.setTimeout(() => setShareCopied(false), 1800)
    } catch {
      // Clipboard indisponível; o link continua visível na barra de endereço.
      setShareCopied(false)
      setCopyFailed(true)
    }
  }

  const send = async () => {
    if (!canSend) return
    setSendState({ kind: 'sending' })
    const target = withQuery(normalizeWebhookUrl(message.webhookUrl), message)
    const { body, headers } = createSendBody(built.payload, attachments)

    try {
      const response = await fetch(target, { method: 'POST', body, headers })
      if (response.ok) {
        const text = await response.text()
        let detail = 'Mensagem aceita pelo Fluxer.'
        if (text) {
          try {
            const created = JSON.parse(text) as { id?: string }
            detail = created.id ? `Mensagem enviada · ID ${created.id}` : detail
          } catch {
            detail = text
          }
        }
        setSendState({ kind: 'success', status: response.status, detail })
      } else {
        const text = await response.text()
        setSendState({ kind: 'error', detail: `HTTP ${response.status}${text ? ` — ${text.slice(0, 500)}` : ''}` })
      }
    } catch (error) {
      setSendState({
        kind: 'error',
        detail: error instanceof Error ? `Falha de rede ou CORS: ${error.message}` : 'Falha de rede ou CORS.',
      })
    }
  }

  const clearCanvas = () => {
    setMessage((current) => ({
      ...emptyMessage(),
      webhookUrl: current.webhookUrl,
      username: current.username,
      avatarUrl: current.avatarUrl,
      wait: current.wait,
      mentions: current.mentions,
      threadId: current.threadId,
      threadName: current.threadName,
      appliedTags: current.appliedTags,
    }))
    setAttachments([])
    setSendState({ kind: 'idle' })
  }

  return (
    <main className="app-shell" data-editor-theme={editorTheme}>
      <Ocean background />
      <div className="composer-main canvas-composer">
        {filePicker}
        <nav className="editor-jumps" aria-label="Atalhos do editor">
          {Object.entries({ 'message-editor': 'Mensagem', destino: 'Destino', 'message-preview': 'Prévia' }).map(([id, label]) => (
            <button key={id} type="button" onClick={() => {
              const section = document.getElementById(id)
              section?.focus({ preventScroll: true })
              section?.scrollIntoView()
            }}>{label}</button>
          ))}
        </nav>
        <header className="composer-toolbar" onKeyDown={event => {
          if (event.key !== 'Escape') return
          const details = event.currentTarget.querySelector<HTMLDetailsElement>('details[open]')
          if (details) {
            details.open = false
            details.querySelector('summary')?.focus()
          }
        }}>
          <a className="landing-brand" href={landingHref()} aria-label="fluhook">
            <span className="brand-mark"><LogoMark /></span>
            <span>fluhook</span>
          </a>
          <h1>Editor</h1>
          <div className="composer-toolbar-actions">
            <span className="sr-only" aria-live="polite">{issues.length ? `${issues.length} validações pendentes. ${issues[0].message}` : ''}</span>
            {issues.length ? (
              <details className="send-feedback-details">
                <summary className="send-feedback error">
                  <IconAlertTriangle size={17} /> {issues[0].message}{issues.length > 1 ? ` (+${issues.length - 1})` : ''}
                </summary>
                <ul className="send-feedback-popover" aria-label="Validações do payload">
                  {issues.map((issue) => <li key={`${issue.path}-${issue.message}`}>{issue.message}</li>)}
                </ul>
              </details>
            ) : null}
            {sendState.kind === 'error' ? (
              <details className="send-feedback-details">
                <summary className="send-feedback error" role="alert">Falha ao enviar</summary>
                <div className="send-feedback-popover" role="alert">{sendState.detail}</div>
              </details>
            ) : null}
            <button type="button" className="small-button subtle" onClick={() => setClearConfirmOpen(true)}>
              <IconEraser size={17} /> Limpar
            </button>
            <div className="send-area">
              {sendState.kind === 'success' ? <span className="send-feedback success" role="status">{sendState.detail}</span> : null}
              <button type="button" className="send-button" onClick={send} disabled={!canSend}>
                {sendState.kind === 'sending' ? 'Enviando…' : 'Enviar webhook'}
                {sendState.kind === 'success' ? <IconPaperPlane size={18} /> : <IconSend size={16} />}
              </button>
            </div>
          </div>
        </header>

        <Dialog open={clearConfirmOpen} onClose={() => setClearConfirmOpen(false)} title="Limpar mensagem?">
          <p className="dialog-copy">Isso apaga o texto, os embeds e os anexos da mensagem atual. O destino e as opções continuam.</p>
          <div className="dialog-actions">
            <button type="button" className="small-button subtle" onClick={() => setClearConfirmOpen(false)}>Cancelar</button>
            <button
              type="button"
              className="small-button dialog-danger"
              onClick={() => {
                clearCanvas()
                setClearConfirmOpen(false)
              }}
            >
              Limpar mensagem
            </button>
          </div>
        </Dialog>

        <ResizableWorkspace>
          <div id="message-editor" tabIndex={-1} className="editor-column canvas-editor-column">
            <MessageCanvas {...canvasProps} message={previewMessage} issues={canvasIssues} />
          </div>

          <aside id="message-preview" tabIndex={-1} className="preview-column utility-column" aria-label="Prévia e código">
            <div className="sticky-stack">
              <Preview
                resizable
                message={previewMessage}
                attachments={attachments}
                theme={previewTheme}
                onThemeChange={setPreviewTheme}
              />

              <section id="destino" tabIndex={-1} className="panel target-panel" aria-label="Destino">
                <div className="panel-heading">
                  <h2 data-icon-state="active"><WebhookIcon size={22} /> Destino</h2>
                  <button type="button" className="small-button subtle" onClick={openFilePicker}>
                    <IconAttachment size={17} /> Anexar
                  </button>
                </div>

                <FieldShell
                  label="URL do webhook"
                  hint="O link vivo inclui o token. Compartilhe só com quem pode enviar mensagens."
                >
                  <TextInput
                    value={message.webhookUrl}
                    onChange={(event) => update({ webhookUrl: event.target.value })}
                    placeholder="https://fluxer.com/api/v1/webhooks/…"
                    inputMode="url"
                    spellCheck={false}
                  />
                </FieldShell>

                {identityFields}

                <button type="button" className="small-button share-copy-button" onClick={copyShareLink} disabled={!shareUrl}>
                  <span className="share-symbol" data-copied={shareCopied}>
                    <IconLink size={18} />
                    <IconCheck aria-hidden="true" size={18} />
                  </span>
                  {shareCopied ? 'Link copiado' : 'Copiar link vivo'}
                </button>
                <span className="sr-only" role="status">{copyFailed ? 'Não foi possível copiar. Selecione o link manualmente.' : shareCopied ? 'Link copiado' : ''}</span>
                {copyFailed && shareUrl && (
                  <FieldShell label="Não foi possível copiar. Selecione o link manualmente.">
                    <TextInput readOnly value={shareUrl} onFocus={event => event.target.select()} />
                  </FieldShell>
                )}
              </section>

              <JsonPanel
                json={built.json}
                webhookUrl={normalizeWebhookUrl(message.webhookUrl)}
                wait={message.wait}
                hasAttachments={attachments.length > 0}
                attachmentSources={attachmentSources}
              />

              <SendOptions message={message} update={update} />

              <nav className="composer-toolbar-links composer-links-footer" aria-label="Ajuda do composer">
                <a href="https://docs.fluxer.com/http-api/webhooks/" target="_blank" rel="noreferrer"><IconBook size={18} /> Docs do Fluxer</a>
                <a href="https://github.com/horizzon3507/fluhook" target="_blank" rel="noreferrer"><IconWorld size={18} /> Código no GitHub</a>
                <ThemeButton editorTheme={editorTheme} toggleEditorTheme={toggleEditorTheme} />
              </nav>
            </div>
          </aside>
        </ResizableWorkspace>
      </div>
    </main>
  )
}
