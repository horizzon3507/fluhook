import { useEffect, useMemo, useRef, useState } from 'react'
import { IconAlertTriangle, IconCheck, IconCircleCheck, IconCopy, IconEraser, IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand, IconPaperclip, IconPlus, IconSend } from '@tabler/icons-react'
import { EmbedEditor } from './components/EmbedEditor'
import { FieldShell, TextArea, TextInput } from './components/Field'
import { JsonPanel } from './components/JsonPanel'
import { Dialog } from './components/Dialog'
import { Checkbox } from './components/Checkbox'
import LogoMark from './components/LogoMark'
import { Preview } from './components/Preview'
import { ResizeHandle } from './components/ResizeHandle'
import { ResizableWorkspace } from './components/ResizableWorkspace'
import {
  buildPayload,
  createEmbed,
  createSendBody,
  initialMessage,
  normalizeWebhookUrl,
  webhookTargetIssue,
  withQuery,
} from './lib/payload'
import { landingHref } from './lib/routes'
import { loadLegacySecureDraft, storedAttachmentToFile } from './lib/legacyDraft'
import { absoluteShareUrl, decodeShareState, encodeShareState, shareHash } from './lib/shareLink'
import type { AttachmentState, MentionParse, MessageState, PreviewTheme } from './types'

type SendState =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'success'; status: number; detail: string }
  | { kind: 'error'; detail: string }

const mentionOptions: Array<{ value: MentionParse; label: string }> = [
  { value: 'users', label: 'usuários' },
  { value: 'roles', label: 'cargos' },
  { value: 'everyone', label: '@everyone/@here' },
]

const defaultSidebarWidth = 284
const minSidebarWidth = 220
const maxSidebarWidth = 440
const clampSidebarWidth = (width: number) => Math.round(Math.max(minSidebarWidth, Math.min(maxSidebarWidth, width)))
const validSidebarWidth = (width: unknown) => typeof width === 'number' && Number.isFinite(width)
const previewThemeValues: PreviewTheme[] = ['light', 'dark', 'dark-legacy', 'midnight']
const validPreviewTheme = (theme: unknown): theme is PreviewTheme => typeof theme === 'string' && previewThemeValues.includes(theme as PreviewTheme)

const sidebarWidthStorageKey = 'fluhook-sidebar-width'

export default function Composer() {
  const [initialSharedState] = useState(() => decodeShareState())
  const [message, setMessage] = useState<MessageState>(() => initialSharedState?.message ?? initialMessage())
  const [attachments, setAttachmentsState] = useState<AttachmentState[]>(() => initialSharedState?.attachments ?? [])
  const [stateReady, setStateReady] = useState(() => Boolean(initialSharedState))
  const [sendState, setSendState] = useState<SendState>({ kind: 'idle' })
  const [openEmbedId, setOpenEmbedId] = useState<string | null>(null)
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    try {
      const width = Number(localStorage.getItem(sidebarWidthStorageKey))
      return validSidebarWidth(width) && width > 0 ? clampSidebarWidth(width) : defaultSidebarWidth
    } catch {
      return defaultSidebarWidth
    }
  })
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('fluhook-sidebar-collapsed') === 'true'
    } catch {
      return false
    }
  })
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>(() => initialSharedState?.previewTheme ?? 'dark')
  const [exportOpen, setExportOpen] = useState(false)
  const [shareUrl, setShareUrl] = useState('')
  const [shareCopied, setShareCopied] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const setAttachments = (next: AttachmentState[] | ((current: AttachmentState[]) => AttachmentState[])) => {
    setAttachmentsState((current) => typeof next === 'function' ? next(current) : next)
  }

  const built = useMemo(() => buildPayload(message, attachments), [message, attachments])
  const targetIssue = webhookTargetIssue(normalizeWebhookUrl(message.webhookUrl))
  const issues = [
    ...(targetIssue ? [{ path: 'webhook_url', message: targetIssue }] : []),
    ...built.issues,
  ]
  const canSend = issues.length === 0 && sendState.kind !== 'sending'

  useEffect(() => {
    if (initialSharedState) return
    let active = true
    void loadLegacySecureDraft()
      .then((draft) => {
        if (!active || !draft) return
        const workspace = draft.workspaces.find((item) => item.id === draft.activeWorkspaceId) ?? draft.workspaces[0]
        if (!workspace) return
        setMessage({ ...initialMessage(), ...workspace.message })
        setAttachmentsState(workspace.attachments.map(storedAttachmentToFile))
        let hasStoredWidth = false
        try {
          hasStoredWidth = localStorage.getItem(sidebarWidthStorageKey) !== null
        } catch {
          hasStoredWidth = false
        }
        if (!hasStoredWidth && validSidebarWidth(draft.ui?.sidebarWidth)) {
          const width = clampSidebarWidth(draft.ui?.sidebarWidth as number)
          setSidebarWidth(width)
        }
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
      setAttachmentsState(shared.attachments)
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
          try {
            const nextHash = shareHash(encoded)
            if (window.location.hash !== nextHash) window.history.replaceState(null, '', nextHash)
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

  const update = (patch: Partial<MessageState>) => {
    setMessage((current) => ({ ...current, ...patch }))
  }

  const copyShareLink = async () => {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setShareCopied(true)
      window.setTimeout(() => setShareCopied(false), 1800)
    } catch {
      // Clipboard indisponível; o link continua visível na barra de endereço.
    }
  }

  const moveEmbed = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= message.embeds.length) return
    const embeds = [...message.embeds]
    const [embed] = embeds.splice(index, 1)
    embeds.splice(target, 0, embed)
    update({ embeds })
  }

  const insertEmbed = (index: number) => {
    if (message.embeds.length >= 10) return
    const embed = createEmbed()
    const embeds = [...message.embeds]
    embeds.splice(index, 0, embed)
    setOpenEmbedId(embed.id)
    update({ embeds })
  }

  const updateEmbed = (embedId: string, embed: MessageState['embeds'][number]) => {
    update({ embeds: message.embeds.map((item) => (item.id === embedId ? embed : item)) })
  }

  const openFilePicker = () => {
    if (!fileInput.current) return
    fileInput.current.value = ''
    fileInput.current.click()
  }

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return
    setAttachments((current) => [
      ...current,
      ...Array.from(files).map((file) => ({ id: crypto.randomUUID(), file, description: '' })),
    ])
    if (fileInput.current) fileInput.current.value = ''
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

  const reset = () => {
    setMessage(initialMessage())
    setAttachments([])
    setSendState({ kind: 'idle' })
    setOpenEmbedId(null)
  }

  const commitSidebarWidth = (width: number) => {
    const next = clampSidebarWidth(width)
    setSidebarWidth(next)
    try {
      localStorage.setItem(sidebarWidthStorageKey, String(next))
    } catch {
      // A largura continua aplicada na sessão quando o armazenamento não está disponível.
    }
  }

  const toggleSidebar = () => {
    const collapsed = !sidebarCollapsed
    setSidebarCollapsed(collapsed)
    try {
      localStorage.setItem('fluhook-sidebar-collapsed', String(collapsed))
    } catch {
      // Recolher a sidebar não depende da disponibilidade do armazenamento.
    }
    window.requestAnimationFrame(() => {
      if (collapsed) sidebarToggle.current?.focus()
      else sidebarClose.current?.focus()
    })
  }

  const sidebarToggle = useRef<HTMLButtonElement>(null)
  const sidebarClose = useRef<HTMLButtonElement>(null)

  return (
    <main className="app-shell" style={{ gridTemplateColumns: sidebarCollapsed ? 'minmax(0, 1fr)' : `${sidebarWidth}px minmax(0, 1fr)` }}>




      <aside id="composer-sidebar" className="composer-sidebar" aria-label="Configurações do composer" hidden={sidebarCollapsed}>
        <div className="sidebar-top">
          <a className="landing-brand" href={landingHref()} aria-label="fluhook">
            <span className="brand-mark"><LogoMark /></span>
            <span>fluhook</span>
          </a>
          <button ref={sidebarClose} type="button" className="icon-button" aria-label="Recolher sidebar" title="Recolher sidebar" aria-expanded={!sidebarCollapsed} aria-controls="composer-sidebar" onClick={toggleSidebar}>
            <IconLayoutSidebarLeftCollapse size={19} />
          </button>
        </div>

        <section className="panel share-panel">
          <div className="panel-heading">
            <div>
              <h2>Link vivo</h2>
            </div>
          </div>
          <p className="share-copy">
            O endereço atualiza sozinho com todos os dados do webhook, incluindo URL, embeds, opções e anexos.
          </p>
          <button type="button" className="small-button share-copy-button" onClick={copyShareLink} disabled={!shareUrl}>
            {shareCopied ? <IconCheck size={14} /> : <IconCopy size={14} />}
            {shareCopied ? 'link copiado' : 'copiar link vivo'}
          </button>
        </section>

            <section className="panel target-panel">
              <div className="panel-heading">
                <div>
                  <h2>Destino</h2>
                </div>
                <button type="button" className="small-button subtle" onClick={reset}>
                  <IconEraser size={14} /> limpar
                </button>
              </div>

              <FieldShell
                label="URL do webhook"
                hint="Entra no link vivo; compartilhe apenas com quem pode ver o token."
              >
                <TextInput
                  value={message.webhookUrl}
                  onChange={(event) => update({ webhookUrl: event.target.value })}
                  placeholder="https://fluxer.com/api/v1/webhooks/…"
                  inputMode="url"
                  spellCheck={false}
                />
              </FieldShell>
            </section>

            <details className="panel sidebar-section-disclosure">
              <summary>Remetente{message.username || message.avatarUrl ? ' · personalizado' : ''}</summary>
              <div className="embed-grid">
                <FieldShell label="Nome por mensagem" count={message.username.length} max={80}>
                  <TextInput value={message.username} onChange={(event) => update({ username: event.target.value })} placeholder="Nome exibido" />
                </FieldShell>
                <FieldShell label="Avatar por mensagem">
                  <TextInput value={message.avatarUrl} onChange={(event) => update({ avatarUrl: event.target.value })} placeholder="https://…" inputMode="url" />
                </FieldShell>
              </div>
            </details>

            <details className="panel message-options-panel sidebar-section-disclosure">
              <summary>Opções de envio</summary>

              <div className="sidebar-option-group">
                <h3>Menções que notificam</h3>
                <div className="mentions-row" role="group" aria-label="Menções permitidas">
                  {mentionOptions.map((option) => (
                    <Checkbox
                      key={option.value}
                      checked={message.mentions.includes(option.value)}
                      onChange={(event) => {
                        update({
                          mentions: event.target.checked
                            ? [...message.mentions, option.value]
                            : message.mentions.filter((mention) => mention !== option.value),
                        })
                      }}
                    >
                      {option.label}
                    </Checkbox>
                  ))}
                </div>
              </div>

              <div className="sidebar-option-group">
                <h3>Resposta</h3>
                <Checkbox checked={message.wait} onChange={(event) => update({ wait: event.target.checked })}>
                  esperar a mensagem criada (`wait=true`)
                </Checkbox>
              </div>

              <details className="sidebar-option-group sidebar-disclosure">
                <summary>Threads e fóruns</summary>
                <FieldShell label="ID da thread" hint="Envia dentro de uma thread existente.">
                  <TextInput value={message.threadId} onChange={(event) => update({ threadId: event.target.value })} placeholder="1501…" inputMode="numeric" />
                </FieldShell>
                <FieldShell label="Nome de post de fórum" count={message.threadName.length} max={100} hint="Cria um post em canal de fórum/mídia.">
                  <TextInput value={message.threadName} onChange={(event) => update({ threadName: event.target.value })} placeholder="Novo post" />
                </FieldShell>
                <FieldShell label="IDs das tags do fórum" hint="Separados por vírgula; até 5 tags para fóruns que exigem marcação.">
                  <TextInput value={message.appliedTags} onChange={(event) => update({ appliedTags: event.target.value })} placeholder="1501…, 1502…" inputMode="numeric" />
                </FieldShell>
              </details>
            </details>

            <section className="send-panel">
              {issues.length ? (
                <div className="issue-list" aria-live="polite">
                  {issues.slice(0, 5).map((issue) => (
                    <div className="issue" key={`${issue.path}-${issue.message}`}>
                      <IconAlertTriangle size={14} /> {issue.message}
                    </div>
                  ))}
                  {issues.length > 5 ? <span className="empty-note">+{issues.length - 5} validações</span> : null}
                </div>
              ) : (
                <div className="ready-line"><IconCircleCheck size={16} /> <span>payload válido</span></div>
              )}
              <button type="button" className="send-button" onClick={send} disabled={!canSend}>
                {sendState.kind === 'sending' ? 'enviando…' : 'enviar webhook'}
                <IconSend size={17} />
              </button>
              {sendState.kind === 'success' ? <p className="send-status success">{sendState.detail} · HTTP {sendState.status}</p> : null}
              {sendState.kind === 'error' ? <p className="send-status error">{sendState.detail}</p> : null}
            </section>
      </aside>

      {!sidebarCollapsed && <ResizeHandle
        className="sidebar-resize-handle"
        style={{ left: sidebarWidth - 6 }}
        label="Redimensionar sidebar"
        controls="composer-sidebar"
        value={sidebarWidth}
        min={minSidebarWidth}
        max={maxSidebarWidth}
        step={16}
        onChange={(width) => setSidebarWidth(clampSidebarWidth(width))}
        onCommit={commitSidebarWidth}
        onReset={() => commitSidebarWidth(defaultSidebarWidth)}
      />}

      <div className="composer-main">
        <header className="composer-toolbar">
          {sidebarCollapsed ? (
            <button ref={sidebarToggle} type="button" className="icon-button" aria-label="Expandir sidebar" title="Expandir sidebar" aria-expanded="false" aria-controls="composer-sidebar" onClick={toggleSidebar}>
              <IconLayoutSidebarLeftExpand size={19} />
            </button>
          ) : null}
          <div className="composer-title">
            <span>Composer</span>
            <h1>Mensagem</h1>
          </div>
          <div className="composer-toolbar-actions">
            <details className="composer-help">
              <summary>Ajuda</summary>
              <nav aria-label="Ajuda do composer">
            <a href="https://docs.fluxer.com/http-api/webhooks/" target="_blank" rel="noreferrer">docs do Fluxer</a>
            <a href="https://github.com/horizzon3507/fluhook" target="_blank" rel="noreferrer">código no GitHub</a>
              </nav>
            </details>
            <button type="button" className="small-button" onClick={(event) => {
              event.currentTarget.focus()
              setExportOpen(true)
            }}>Exportar</button>
          </div>
        </header>
      <ResizableWorkspace>
        <div id="message-editor" className="editor-column" tabIndex={-1}>
          <section className="panel message-flow-panel" aria-label="Mensagem">
            <div className="block-flow" aria-label="Blocos da mensagem">
              <div className="message-text-block">
                <FieldShell label="Texto" count={message.content.length} max={4000} hint="Markdown do Fluxer aparece na prévia: links, emoji, headings, listas, citações, subtexto e código.">
                  <TextArea rows={8} value={message.content} onChange={(event) => update({ content: event.target.value })} placeholder="Escreva a mensagem…" />
                </FieldShell>
              </div>

              {message.embeds.map((embed, index) => (
                <div className="embed-flow-block" key={embed.id}>
                  <EmbedEditor
                    embed={embed}
                    index={index}
                    onChange={(next) => updateEmbed(embed.id, next)}
                    onMoveDown={() => moveEmbed(index, 1)}
                    onMoveUp={() => moveEmbed(index, -1)}
                    canMoveDown={index < message.embeds.length - 1}
                    canMoveUp={index > 0}
                    open={openEmbedId === embed.id}
                    onOpenChange={(open) => setOpenEmbedId((current) => open ? embed.id : current === embed.id ? null : current)}
                    onRemove={() => {
                      if (openEmbedId === embed.id) setOpenEmbedId(null)
                      update({ embeds: message.embeds.filter((item) => item.id !== embed.id) })
                    }}
                  />
                </div>
              ))}
              <div className="flow-insert">
                <button type="button" onClick={() => insertEmbed(message.embeds.length)} disabled={message.embeds.length >= 10}>
                  <IconPlus size={13} /> Adicionar embed <span>({message.embeds.length}/10)</span>
                </button>
              </div>
            </div>

            <div className="attachment-editor composer-attachments">
              <input ref={fileInput} type="file" multiple hidden onChange={(event) => addFiles(event.target.files)} />
              <div className="attachment-toolbar">
                <button type="button" className="small-button" onClick={openFilePicker}>
                  <IconPaperclip size={14} /> anexar arquivos
                </button>
                <span>{attachments.length ? `${attachments.length} arquivo${attachments.length === 1 ? '' : 's'}` : 'opcionais'}</span>
              </div>
              {attachments.map((attachment) => (
                <div className="file-row" key={attachment.id}>
                  <span>{attachment.file.name}</span>
                  <TextInput
                    value={attachment.description}
                    onChange={(event) => setAttachments((current) => current.map((item) => item.id === attachment.id ? { ...item, description: event.target.value } : item))}
                    placeholder="texto alternativo"
                  />
                  <button type="button" className="icon-button" aria-label={`Remover ${attachment.file.name}`} onClick={() => setAttachments((current) => current.filter((item) => item.id !== attachment.id))}>
                    remover
                  </button>
                </div>
              ))}
            </div>
          </section>


        </div>

        <aside id="message-preview" className="preview-column" tabIndex={-1} aria-label="Prévia da mensagem">
          <div className="sticky-stack">
            <Preview message={message} attachments={attachments} theme={previewTheme} onThemeChange={setPreviewTheme} />
            <JsonPanel
              json={built.json}
              webhookUrl={normalizeWebhookUrl(message.webhookUrl)}
              wait={message.wait}
              hasAttachments={attachments.length > 0}
            />
          </div>
        </aside>
      </ResizableWorkspace>

      <Dialog open={exportOpen} onClose={() => setExportOpen(false)} title="Exportar mensagem">
        <JsonPanel
          json={built.json}
          webhookUrl={normalizeWebhookUrl(message.webhookUrl)}
          wait={message.wait}
          hasAttachments={attachments.length > 0}
        />
      </Dialog>

      <nav className="mobile-workspace-nav" aria-label="Navegação do composer">
        <button type="button" onClick={() => { const target = document.getElementById('message-editor'); target?.scrollIntoView({ block: 'start' }); target?.focus({ preventScroll: true }) }}>Editar</button>
        <button type="button" onClick={() => { const target = document.getElementById('message-preview'); target?.scrollIntoView({ block: 'start' }); target?.focus({ preventScroll: true }) }}>Prévia</button>
      </nav>

      </div>
    </main>
  )
}
