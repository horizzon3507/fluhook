import { useEffect, useMemo, useRef, useState } from 'react'
import { IconAlertTriangle, IconCheck, IconCircleCheck, IconEraser, IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand, IconPaperclip, IconPencil, IconPlus, IconSend, IconTrash, IconX } from '@tabler/icons-react'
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
import { loadSecureDraft, saveSecureDraft, storedAttachmentToFile } from './lib/secureDraft'
import type { AttachmentState, MentionParse, MessageState, PreviewTheme, WorkspaceState } from './types'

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

const createWorkspace = (name: string, blank = false): WorkspaceState => ({
  id: crypto.randomUUID(),
  name,
  message: blank ? { ...initialMessage(), content: '', embeds: [] } : initialMessage(),
  attachments: [],
})

export default function Composer() {
  const [workspaces, setWorkspaces] = useState<WorkspaceState[]>(() => [createWorkspace('Webhook 1')])
  const [activeWorkspaceId, setActiveWorkspaceId] = useState('')
  const [editingWorkspaceId, setEditingWorkspaceId] = useState<string | null>(null)
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null)
  const [workspaceNameDraft, setWorkspaceNameDraft] = useState('')
  const [draftReady, setDraftReady] = useState(false)
  const [sendState, setSendState] = useState<SendState>({ kind: 'idle' })
  const [openEmbedId, setOpenEmbedId] = useState<string | null>(null)
  const [sidebarWidth, setSidebarWidth] = useState(defaultSidebarWidth)
  const [savedSidebarWidth, setSavedSidebarWidth] = useState(defaultSidebarWidth)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('fluhook-sidebar-collapsed') === 'true'
    } catch {
      return false
    }
  })
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>('dark')
  const [exportOpen, setExportOpen] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const activeWorkspace = workspaces.find((workspace) => workspace.id === activeWorkspaceId) ?? workspaces[0]
  const { message, attachments } = activeWorkspace

  const updateActiveWorkspace = (updater: (workspace: WorkspaceState) => WorkspaceState) => {
    setWorkspaces((current) => current.map((workspace) => workspace.id === activeWorkspace.id ? updater(workspace) : workspace))
  }

  const setAttachments = (next: AttachmentState[] | ((current: AttachmentState[]) => AttachmentState[])) => {
    updateActiveWorkspace((workspace) => ({
      ...workspace,
      attachments: typeof next === 'function' ? next(workspace.attachments) : next,
    }))
  }

  const built = useMemo(() => buildPayload(message, attachments), [message, attachments])
  const targetIssue = webhookTargetIssue(normalizeWebhookUrl(message.webhookUrl))
  const issues = [
    ...(targetIssue ? [{ path: 'webhook_url', message: targetIssue }] : []),
    ...built.issues,
  ]
  const canSend = issues.length === 0 && sendState.kind !== 'sending'

  useEffect(() => {
    let active = true
    void loadSecureDraft()
      .then((draft) => {
        if (!active || !draft) return
        setWorkspaces(draft.workspaces.map((workspace, index) => ({
          ...workspace,
          name: workspace.name || `Webhook ${index + 1}`,
          message: { ...initialMessage(), ...workspace.message },
          attachments: workspace.attachments.map(storedAttachmentToFile),
        })))
        setActiveWorkspaceId(draft.activeWorkspaceId)
        if (validSidebarWidth(draft.ui?.sidebarWidth)) {
          const width = clampSidebarWidth(draft.ui?.sidebarWidth as number)
          setSidebarWidth(width)
          setSavedSidebarWidth(width)
        }
        if (validPreviewTheme(draft.ui?.previewTheme)) setPreviewTheme(draft.ui.previewTheme)
      })
      .catch(() => {
        // Sem IndexedDB/WebCrypto o composer ainda abre; apenas não restaura o rascunho.
      })
      .finally(() => {
        if (active) setDraftReady(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!draftReady) return
    const timeout = window.setTimeout(() => {
      void saveSecureDraft(workspaces, activeWorkspace.id, { sidebarWidth: savedSidebarWidth, previewTheme }).catch(() => {
        // O composer continua funcionando quando o armazenamento local estiver cheio ou indisponível.
      })
    }, 250)
    return () => window.clearTimeout(timeout)
  }, [activeWorkspace.id, draftReady, previewTheme, savedSidebarWidth, workspaces])

  useEffect(() => {
    setSendState((current) => current.kind === 'idle' ? current : { kind: 'idle' })
  }, [message, attachments])

  const update = (patch: Partial<MessageState>) => {
    updateActiveWorkspace((workspace) => ({
      ...workspace,
      message: { ...workspace.message, ...patch },
    }))
  }

  const activateWorkspace = (workspaceId: string) => {
    setActiveWorkspaceId(workspaceId)
    setEditingWorkspaceId(null)
    setConfirmingDeleteId(null)
    setOpenEmbedId(null)
    setSendState({ kind: 'idle' })
  }

  const addWorkspace = () => {
    const workspace = createWorkspace(`Webhook ${workspaces.length + 1}`, true)
    setWorkspaces((current) => [...current, workspace])
    activateWorkspace(workspace.id)
  }

  const startRenameWorkspace = (workspace: WorkspaceState) => {
    setConfirmingDeleteId(null)
    setEditingWorkspaceId(workspace.id)
    setWorkspaceNameDraft(workspace.name)
  }

  const commitRenameWorkspace = () => {
    const name = workspaceNameDraft.trim()
    if (editingWorkspaceId && name) {
      setWorkspaces((current) => current.map((workspace) => workspace.id === editingWorkspaceId ? { ...workspace, name } : workspace))
    }
    setEditingWorkspaceId(null)
  }

  const requestDeleteWorkspace = (workspace: WorkspaceState) => {
    if (workspaces.length <= 1) return
    setEditingWorkspaceId(null)
    setConfirmingDeleteId(workspace.id)
  }

  const deleteWorkspace = (workspaceToDelete: WorkspaceState) => {
    if (workspaces.length <= 1) return
    const index = workspaces.findIndex((workspace) => workspace.id === workspaceToDelete.id)
    const remaining = workspaces.filter((workspace) => workspace.id !== workspaceToDelete.id)
    setConfirmingDeleteId(null)
    setWorkspaces(remaining)
    if (workspaceToDelete.id === activeWorkspace.id) {
      activateWorkspace(remaining[Math.max(0, index - 1)].id)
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
    updateActiveWorkspace((workspace) => ({
      ...workspace,
      message: initialMessage(),
      attachments: [],
    }))
    setSendState({ kind: 'idle' })
    setOpenEmbedId(null)
  }

  const commitSidebarWidth = (width: number) => {
    const next = clampSidebarWidth(width)
    setSidebarWidth(next)
    setSavedSidebarWidth(next)
  }

  const toggleSidebar = () => {
    const collapsed = !sidebarCollapsed
    setSidebarCollapsed(collapsed)
    try {
      localStorage.setItem('fluhook-sidebar-collapsed', String(collapsed))
    } catch {
      // Recolher a sidebar não depende da disponibilidade do armazenamento.
    }
    if (collapsed) sidebarToggle.current?.focus()
  }

  const sidebarToggle = useRef<HTMLButtonElement>(null)

  return (
    <main className="app-shell" style={{ gridTemplateColumns: sidebarCollapsed ? 'minmax(0, 1fr)' : `${sidebarWidth}px minmax(0, 1fr)` }}>




      <aside id="composer-sidebar" className="composer-sidebar" aria-label="Configurações do composer" hidden={sidebarCollapsed}>
        <div className="sidebar-top">
          <a className="landing-brand" href={landingHref()} aria-label="fluhook">
            <span className="brand-mark"><LogoMark /></span>
            <span>fluhook</span>
          </a>
          <button type="button" className="icon-button" aria-label="Recolher sidebar" title="Recolher sidebar" aria-expanded={!sidebarCollapsed} aria-controls="composer-sidebar" onClick={toggleSidebar}>
            <IconLayoutSidebarLeftCollapse size={19} />
          </button>
          <label className="sidebar-width-control">
            <span>largura</span>
            <input type="range" aria-label="Largura da sidebar" min={minSidebarWidth} max={maxSidebarWidth} value={sidebarWidth} onChange={(event) => commitSidebarWidth(Number(event.target.value))} />
          </label>
        </div>

        <section className="panel workspace-panel">
          <div className="panel-heading">
            <div>
              <h2>Workspaces</h2>
            </div>
            <button type="button" className="icon-button" onClick={addWorkspace} aria-label="Criar workspace">
              <IconPlus size={15} />
            </button>
          </div>

          <div className="workspace-list">
            {workspaces.map((workspace) => {
              const selected = workspace.id === activeWorkspace.id
              const editing = workspace.id === editingWorkspaceId
              return (
                <div className={selected ? 'workspace-row active' : 'workspace-row'} key={workspace.id}>
                  {editing ? (
                    <TextInput
                      className="workspace-name-input"
                      value={workspaceNameDraft}
                      onChange={(event) => setWorkspaceNameDraft(event.target.value)}
                      onBlur={commitRenameWorkspace}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') commitRenameWorkspace()
                        if (event.key === 'Escape') setEditingWorkspaceId(null)
                      }}
                      autoFocus
                    />
                  ) : (
                    <button type="button" className="workspace-select" onClick={() => activateWorkspace(workspace.id)}>
                      <span>{workspace.name}</span>
                      <small>{workspace.message.webhookUrl ? 'webhook configurado' : 'sem webhook'}</small>
                    </button>
                  )}
                  <div className="workspace-actions">
                    {confirmingDeleteId === workspace.id ? (
                      <>
                        <span className="workspace-delete-copy">apagar?</span>
                        <button type="button" className="icon-button danger" onClick={() => deleteWorkspace(workspace)} aria-label={`Confirmar exclusão de ${workspace.name}`}>
                          <IconCheck size={13} />
                        </button>
                        <button type="button" className="icon-button" onClick={() => setConfirmingDeleteId(null)} aria-label={`Cancelar exclusão de ${workspace.name}`}>
                          <IconX size={13} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="icon-button" onClick={() => startRenameWorkspace(workspace)} aria-label={`Renomear ${workspace.name}`}>
                          <IconPencil size={13} />
                        </button>
                        <button type="button" className="icon-button danger" onClick={() => requestDeleteWorkspace(workspace)} disabled={workspaces.length <= 1} aria-label={`Apagar ${workspace.name}`}>
                          <IconTrash size={13} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

            <section className="panel target-panel">
              <div className="panel-heading">
                <div>
                  <h2>Webhook</h2>
                </div>
                <button type="button" className="small-button subtle" onClick={reset}>
                  <IconEraser size={14} /> limpar
                </button>
              </div>

              <FieldShell
                label="URL do webhook"
                hint="A URL e o rascunho ficam criptografados neste navegador."
              >
                <TextInput
                  value={message.webhookUrl}
                  onChange={(event) => update({ webhookUrl: event.target.value })}
                  placeholder="https://fluxer.com/api/v1/webhooks/…"
                  inputMode="url"
                  spellCheck={false}
                />
              </FieldShell>

              <div className="embed-grid">
                <FieldShell label="Nome por mensagem" count={message.username.length} max={80}>
                  <TextInput value={message.username} onChange={(event) => update({ username: event.target.value })} placeholder="Nome exibido" />
                </FieldShell>
                <FieldShell label="Avatar por mensagem">
                  <TextInput value={message.avatarUrl} onChange={(event) => update({ avatarUrl: event.target.value })} placeholder="https://…" inputMode="url" />
                </FieldShell>
              </div>
            </section>

            <details className="panel message-options-panel sidebar-section-disclosure">
              <summary>Mensagem</summary>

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
          <button ref={sidebarToggle} type="button" className="icon-button" aria-label={sidebarCollapsed ? 'Expandir sidebar' : 'Recolher sidebar'} title={sidebarCollapsed ? 'Expandir sidebar' : 'Recolher sidebar'} aria-expanded={!sidebarCollapsed} aria-controls="composer-sidebar" onClick={toggleSidebar}>
            {sidebarCollapsed ? <IconLayoutSidebarLeftExpand size={19} /> : <IconLayoutSidebarLeftCollapse size={19} />}
          </button>
          <div className="composer-title">
            <span>Mensagem</span>
            <h1>{activeWorkspace.name}</h1>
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
        <div id="message-editor" className="editor-column">
          <section className="panel message-flow-panel" aria-label="Mensagem">
            <div className="block-flow" aria-label="Blocos da mensagem">
              <div className="message-text-block">
                <FieldShell label="Texto" count={message.content.length} max={4000} hint="Markdown do Fluxer aparece na prévia: headings, listas, citações, subtexto e código.">
                  <TextArea rows={8} value={message.content} onChange={(event) => update({ content: event.target.value })} placeholder="Escreva a mensagem…" />
                </FieldShell>
              </div>

              <div className="flow-insert">
                <button type="button" onClick={() => insertEmbed(0)} disabled={message.embeds.length >= 10}>
                  <IconPlus size={13} /> embed aqui
                </button>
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
                    onOpenChange={(open) => setOpenEmbedId(open ? embed.id : null)}
                    onRemove={() => {
                      if (openEmbedId === embed.id) setOpenEmbedId(null)
                      update({ embeds: message.embeds.filter((item) => item.id !== embed.id) })
                    }}
                  />
                  <div className="flow-insert">
                    <button type="button" onClick={() => insertEmbed(index + 1)} disabled={message.embeds.length >= 10}>
                      <IconPlus size={13} /> embed aqui
                    </button>
                  </div>
                </div>
              ))}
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

        <aside id="message-preview" className="preview-column" aria-label="Prévia da mensagem">
          <div className="sticky-stack">
            <Preview message={message} attachments={attachments} theme={previewTheme} onThemeChange={setPreviewTheme} />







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

      </div>
    </main>
  )
}
