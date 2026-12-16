import { useEffect, useMemo, useRef, useState } from 'react'
import { IconAlertTriangle, IconCheck, IconCopy, IconEraser, IconPaperclip, IconSend } from '@tabler/icons-react'
import { FieldShell, TextInput } from './components/Field'
import { JsonPanel } from './components/JsonPanel'
import { Checkbox } from './components/Checkbox'
import LogoMark from './components/LogoMark'
import { MessageCanvas } from './components/MessageCanvas'
import { ResizableWorkspace } from './components/ResizableWorkspace'
import {
  attachmentUploadName,
  buildPayload,
  createEmbed,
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
import type { AttachmentState, EmbedState, MentionParse, MessageState, PreviewTheme } from './types'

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

const mediaKeys: Array<'imageUrl' | 'thumbnailUrl'> = ['imageUrl', 'thumbnailUrl']
const embedMediaAccept = '.png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif'
const supportedEmbedMedia = (file: File) => /\.(png|jpe?g|webp|gif)$/i.test(file.name)

const availableFileName = (name: string, taken: Set<string>) => {
  if (!taken.has(name)) return name
  const extensionIndex = name.lastIndexOf('.')
  const base = extensionIndex > 0 ? name.slice(0, extensionIndex) : name
  const extension = extensionIndex > 0 ? name.slice(extensionIndex) : ''
  let suffix = 2
  while (taken.has(`${base}-${suffix}${extension}`)) suffix += 1
  return `${base}-${suffix}${extension}`
}

const uniqueUploads = (files: File[], attachments: AttachmentState[]) => {
  const taken = new Set(attachments.map(attachmentUploadName))
  return files.map((file) => {
    const uploadName = availableFileName(file.name, taken)
    taken.add(uploadName)
    return { file, uploadName }
  })
}

const embedMediaReferences = (embeds: EmbedState[]) => {
  const references = new Set<string>()
  embeds.forEach((embed) => {
    mediaKeys.forEach((key) => {
      const value = embed[key].trim()
      if (value.startsWith('attachment://')) references.add(value)
    })
  })
  return references
}

const previewThemeValues: PreviewTheme[] = ['light', 'dark', 'dark-legacy', 'midnight']
const validPreviewTheme = (theme: unknown): theme is PreviewTheme => typeof theme === 'string' && previewThemeValues.includes(theme as PreviewTheme)

export default function Composer() {
  const [initialSharedState] = useState(() => decodeShareState())
  const [message, setMessage] = useState<MessageState>(() => initialSharedState?.message ?? initialMessage())
  const [attachments, setAttachmentsState] = useState<AttachmentState[]>(() => initialSharedState?.attachments ?? [])
  const [stateReady, setStateReady] = useState(() => Boolean(initialSharedState))
  const [sendState, setSendState] = useState<SendState>({ kind: 'idle' })
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>(() => initialSharedState?.previewTheme ?? 'dark')
  const [shareUrl, setShareUrl] = useState('')
  const [shareCopied, setShareCopied] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const mediaTarget = useRef<{ embedId: string; key: 'imageUrl' | 'thumbnailUrl' } | null>(null)

  const setAttachments = (next: AttachmentState[] | ((current: AttachmentState[]) => AttachmentState[])) => {
    setAttachmentsState((current) => typeof next === 'function' ? next(current) : next)
  }

  useEffect(() => {
    const input = fileInput.current
    if (!input) return
    const clearMediaTarget = () => {
      mediaTarget.current = null
      input.accept = ''
      input.multiple = true
    }
    input.addEventListener('cancel', clearMediaTarget)
    return () => input.removeEventListener('cancel', clearMediaTarget)
  }, [])

  const built = useMemo(() => buildPayload(message, attachments), [message, attachments])
  const attachmentSources = useMemo(() => {
    const sourceCounts = new Map<string, number>()
    attachments.forEach((attachment) => {
      sourceCounts.set(attachment.file.name, (sourceCounts.get(attachment.file.name) ?? 0) + 1)
    })
    return Object.fromEntries(attachments.map((attachment) => {
      const uploadName = attachmentUploadName(attachment)
      const source = (sourceCounts.get(attachment.file.name) ?? 0) > 1 ? uploadName : attachment.file.name
      return [uploadName, source]
    }))
  }, [attachments])
  const targetIssue = webhookTargetIssue(normalizeWebhookUrl(message.webhookUrl))
  const issues = [
    ...(targetIssue ? [{ path: 'webhook_url', message: targetIssue }] : []),
    ...built.issues,
  ]
  const canvasIssues = built.issues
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

  const insertEmbed = (index: number) => {
    if (message.embeds.length >= 10) return
    const embed = createEmbed()
    const embeds = [...message.embeds]
    embeds.splice(index, 0, embed)
    update({ embeds })
  }

  const updateEmbed = (embedId: string, embed: EmbedState) => {
    update({ embeds: message.embeds.map((item) => (item.id === embedId ? embed : item)) })
  }

  const removeEmbed = (embedId: string) => {
    const embeds = message.embeds.filter((item) => item.id !== embedId)
    const references = embedMediaReferences(embeds)
    setAttachments((current) => current.filter((item) => {
      if (!(item.embedId === embedId && (item.mediaKey === 'imageUrl' || item.mediaKey === 'thumbnailUrl'))) return true
      return references.has(`attachment://${attachmentUploadName(item)}`)
    }))
    update({ embeds })
  }

  const patchAttachment = (id: string, patch: Partial<AttachmentState>) => {
    setAttachments((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item))
  }

  const removeAttachment = (id: string) => {
    const attachment = attachments.find((item) => item.id === id)
    setAttachments((current) => current.filter((item) => item.id !== id))
    if (!attachment) return
    const reference = `attachment://${attachmentUploadName(attachment)}`
    setMessage((current) => ({
      ...current,
      embeds: current.embeds.map((embed) => ({
        ...embed,
        imageUrl: embed.imageUrl.trim() === reference ? '' : embed.imageUrl,
        thumbnailUrl: embed.thumbnailUrl.trim() === reference ? '' : embed.thumbnailUrl,
      })),
    }))
  }

  const openFilePicker = () => {
    if (!fileInput.current) return
    mediaTarget.current = null
    fileInput.current.accept = ''
    fileInput.current.multiple = true
    fileInput.current.value = ''
    fileInput.current.click()
  }

  const openEmbedMediaPicker = (embedId: string, key: 'imageUrl' | 'thumbnailUrl') => {
    if (!fileInput.current) return
    mediaTarget.current = { embedId, key }
    fileInput.current.accept = embedMediaAccept
    fileInput.current.multiple = false
    fileInput.current.value = ''
    fileInput.current.click()
  }

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return
    const target = mediaTarget.current
    mediaTarget.current = null
    if (fileInput.current) {
      fileInput.current.accept = ''
      fileInput.current.multiple = true
    }

    const selectedUploads = uniqueUploads(Array.from(files), attachments)

    if (target) {
      const mediaUpload = selectedUploads[0]
      const file = mediaUpload.file
      if (!supportedEmbedMedia(file)) {
        setSendState({ kind: 'error', detail: 'Imagem do embed precisa ser PNG, JPG, JPEG, WebP ou GIF.' })
        if (fileInput.current) fileInput.current.value = ''
        return
      }
      const extraUploads = selectedUploads.slice(1)
      const embeds = message.embeds.map((embed) => {
        if (embed.id !== target.embedId) return embed
        return target.key === 'imageUrl'
          ? { ...embed, imageUrl: `attachment://${mediaUpload.uploadName}` }
          : { ...embed, thumbnailUrl: `attachment://${mediaUpload.uploadName}` }
      })
      const references = embedMediaReferences(embeds)
      setAttachments((current) => [
        ...current.filter((item) => {
          if (!(item.embedId === target.embedId && item.mediaKey === target.key)) return true
          return references.has(`attachment://${attachmentUploadName(item)}`)
        }),
        { id: crypto.randomUUID(), file, uploadName: mediaUpload.uploadName, description: '', embedId: target.embedId, mediaKey: target.key },
        ...extraUploads.map((upload) => ({ id: crypto.randomUUID(), file: upload.file, uploadName: upload.uploadName, description: '' })),
      ])
      setMessage((current) => ({ ...current, embeds }))
    } else {
      setAttachments((current) => [
        ...current,
        ...selectedUploads.map((upload) => ({ id: crypto.randomUUID(), file: upload.file, uploadName: upload.uploadName, description: '' })),
      ])
    }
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

  const loadExample = () => {
    const example = initialMessage()
    setMessage((current) => ({
      ...example,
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
    <main className="app-shell">
      <div className="composer-main canvas-composer">
        <input
          ref={fileInput}
          type="file"
          multiple
          hidden
          onChange={(event) => addFiles(event.target.files)}
        />
        <header className="composer-toolbar">
          <a className="landing-brand" href={landingHref()} aria-label="fluhook">
            <span className="brand-mark"><LogoMark /></span>
            <span>fluhook</span>
          </a>
          <h1 className="sr-only">Composer de mensagem</h1>
          <div className="composer-toolbar-actions">
            <button type="button" className="small-button subtle" onClick={loadExample}>exemplo</button>
            <button type="button" className="small-button subtle" onClick={clearCanvas}>
              <IconEraser size={14} /> limpar
            </button>
            <div className="send-area">
              <span className="sr-only" aria-live="polite">{issues.length ? `${issues.length} validações pendentes. ${issues[0].message}` : ''}</span>
              {issues.length ? (
                <details className="send-feedback-details">
                  <summary className="send-feedback error">
                    <IconAlertTriangle size={13} /> {issues[0].message}{issues.length > 1 ? ` (+${issues.length - 1})` : ''}
                  </summary>
                  <ul className="send-feedback-popover" aria-label="Validações do payload">
                    {issues.map((issue) => <li key={`${issue.path}-${issue.message}`}>{issue.message}</li>)}
                  </ul>
                </details>
              ) : null}
              {sendState.kind === 'success' ? <span className="send-feedback success" role="status">{sendState.detail}</span> : null}
              {sendState.kind === 'error' ? (
                <details className="send-feedback-details">
                  <summary className="send-feedback error" role="alert">falha ao enviar</summary>
                  <div className="send-feedback-popover" role="alert">{sendState.detail}</div>
                </details>
              ) : null}
              <button type="button" className="send-button" onClick={send} disabled={!canSend}>
                {sendState.kind === 'sending' ? 'enviando…' : 'enviar webhook'}
                <IconSend size={16} />
              </button>
            </div>
          </div>
        </header>

        <ResizableWorkspace>
          <div id="message-editor" className="editor-column canvas-editor-column">
            <MessageCanvas
              message={message}
              attachments={attachments}
              issues={canvasIssues}
              theme={previewTheme}
              onThemeChange={setPreviewTheme}
              onMessagePatch={update}
              onEmbedsChange={(embeds) => update({ embeds })}
              onEmbedChange={updateEmbed}
              onEmbedRemove={removeEmbed}
              onInsertEmbed={insertEmbed}
              onPickFiles={openFilePicker}
              onPickEmbedMedia={openEmbedMediaPicker}
              onAttachmentPatch={patchAttachment}
              onAttachmentRemove={removeAttachment}
            />
          </div>

          <aside id="message-preview" className="preview-column utility-column" aria-label="Ferramentas do webhook">
            <div className="sticky-stack">
              <section className="panel target-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Destino</h2>
                  </div>
                  <button type="button" className="small-button subtle" onClick={openFilePicker}>
                    <IconPaperclip size={14} /> anexar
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

                <div className="embed-grid">
                  <FieldShell label="Nome por mensagem" count={message.username.length} max={80}>
                    <TextInput value={message.username} onChange={(event) => update({ username: event.target.value })} placeholder="Nome exibido" />
                  </FieldShell>
                  <FieldShell label="Avatar por mensagem">
                    <TextInput value={message.avatarUrl} onChange={(event) => update({ avatarUrl: event.target.value })} placeholder="https://…" inputMode="url" />
                  </FieldShell>
                </div>

                <button type="button" className="small-button share-copy-button" onClick={copyShareLink} disabled={!shareUrl}>
                  {shareCopied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                  {shareCopied ? 'link copiado' : 'copiar link vivo'}
                </button>
              </section>

              <JsonPanel
                json={built.json}
                webhookUrl={normalizeWebhookUrl(message.webhookUrl)}
                wait={message.wait}
                hasAttachments={attachments.length > 0}
                attachmentSources={attachmentSources}
              />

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

              <nav className="composer-toolbar-links composer-links-footer" aria-label="Ajuda do composer">
                <a href="https://docs.fluxer.com/http-api/webhooks/" target="_blank" rel="noreferrer">docs do Fluxer</a>
                <a href="https://github.com/horizzon3507/fluhook" target="_blank" rel="noreferrer">código no GitHub</a>
              </nav>
            </div>
          </aside>
        </ResizableWorkspace>
      </div>
    </main>
  )
}
