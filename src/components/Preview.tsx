import { parseTimestamp } from '../lib/parseTimestamp'
import { EmbedImage } from './EmbedImage'
import { AttachmentName } from './AttachmentName'
import { useRef, type RefObject } from 'react'
import { IconHash, IconAttachment } from '../DuoIcons'
import { DEFAULT_EMBED_COLOR, attachmentUploadName } from '../lib/payload'
import { MessageAvatar } from './MessageAvatar'
import { renderMarkdown } from '../lib/markdown'
import { useAttachmentPreviewUrls } from '../lib/useAttachmentPreviewUrls'
import type { AttachmentState, EmbedState, MessageState, PreviewTheme } from '../types'
import { Dropdown } from './Dropdown'

export const themeOptions: Array<{ value: PreviewTheme; label: string }> = [
  { value: 'light', label: 'light' },
  { value: 'dark', label: 'dark' },
  { value: 'dark-legacy', label: 'dark legacy' },
  { value: 'midnight', label: 'midnight' },
]

function EmbedPreview({ embed, resolveMediaUrl }: { embed: EmbedState; resolveMediaUrl: (source: string) => string }) {
  const fields = embed.fields.filter((field) => field.name.trim() || field.value.trim())
  const hasContent = Boolean(
    embed.authorName.trim()
    || embed.title.trim()
    || embed.description.trim()
    || embed.footerText.trim()
    || fields.length
    || embed.imageUrl.trim()
    || embed.thumbnailUrl.trim()
  )
  if (!hasContent) return null

  return (
    <article className="preview-embed" style={{ borderInlineStartColor: embed.color || DEFAULT_EMBED_COLOR }}>
      <div className="preview-embed-main">
        {embed.authorName.trim() ? (
          <div className="preview-embed-author">
            {embed.authorIconUrl.trim() ? <EmbedImage src={embed.authorIconUrl} alt="" /> : null}
            {embed.authorUrl.trim() ? (
              <a href={embed.authorUrl} target="_blank" rel="noreferrer">{embed.authorName}</a>
            ) : (
              <span>{embed.authorName}</span>
            )}
          </div>
        ) : null}
        {embed.title.trim() ? (
          embed.url.trim() ? (
            <a className="preview-embed-title" href={embed.url} target="_blank" rel="noreferrer">{embed.title}</a>
          ) : (
            <div className="preview-embed-title">{embed.title}</div>
          )
        ) : null}
        {embed.description.trim() ? <div className="preview-embed-description">{renderMarkdown(embed.description)}</div> : null}
        {fields.length ? (
          <div className="preview-fields">
            {fields.map((field) => (
              <div className={field.inline ? 'preview-field inline' : 'preview-field'} key={field.id}>
                <strong>{field.name || 'Campo'}</strong>
                <span>{renderMarkdown(field.value || '—')}</span>
              </div>
            ))}
          </div>
        ) : null}
        {embed.imageUrl.trim() ? (
          <div className="preview-image-frame">
            <EmbedImage src={resolveMediaUrl(embed.imageUrl.trim())} alt={embed.imageAlt || 'Imagem do embed'} fallback={<span>{embed.imageAlt || 'Imagem indisponível'}</span>} />
          </div>
        ) : null}
        {embed.footerText.trim() || embed.timestamp ? (
          <div className="preview-footer">
            {embed.footerIconUrl.trim() ? <EmbedImage src={resolveMediaUrl(embed.footerIconUrl.trim())} alt="" /> : null}
            <span>{[embed.footerText.trim(), embed.timestamp ? parseTimestamp(embed.timestamp)?.toLocaleString('pt-BR') ?? 'Data inválida' : ''].filter(Boolean).join(' • ')}</span>
          </div>
        ) : null}
      </div>
      {embed.thumbnailUrl.trim() ? <EmbedImage className="preview-thumbnail" src={resolveMediaUrl(embed.thumbnailUrl.trim())} alt={embed.thumbnailAlt || 'Miniatura'} /> : null}
    </article>
  )
}

function PreviewHeightGrip({ canvas }: { canvas: RefObject<HTMLDivElement | null> }) {
  const drag = useRef({ startY: 0, height: 0 })

  const resize = (height: number) => {
    if (canvas.current) canvas.current.style.height = `${Math.max(64, height)}px`
  }
  const fit = () => canvas.current?.style.removeProperty('height')

  return (
    <button
      type="button"
      className="preview-height-grip"
      aria-label="Redimensionar altura da prévia"
      aria-description="Use as setas para cima e para baixo. Pressione Enter para ajustar ao conteúdo."
      title="Arraste para redimensionar. Clique duas vezes para ajustar ao conteúdo."
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0 || !canvas.current) return
        drag.current = { startY: event.clientY, height: canvas.current.offsetHeight }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={event => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
        resize(drag.current.height + event.clientY - drag.current.startY)
      }}
      onDoubleClick={fit}
      onClick={event => { if (event.detail === 0) fit() }}
      onKeyDown={event => {
        if (!canvas.current || !['ArrowUp', 'ArrowDown'].includes(event.key)) return
        event.preventDefault()
        resize(canvas.current.offsetHeight + (event.key === 'ArrowUp' ? -16 : 16))
      }}
    />
  )
}

interface PreviewProps {
  resizable?: boolean
  message: MessageState
  attachments: AttachmentState[]
  theme: PreviewTheme
  onThemeChange: (theme: PreviewTheme) => void
}

export function Preview({ message, attachments, theme, onThemeChange, resizable }: PreviewProps) {
  const canvas = useRef<HTMLDivElement>(null)
  const resolveMediaUrl = useAttachmentPreviewUrls(attachments)
  const name = message.username.trim() || 'webhook'
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date())
  const isEmpty = !message.content.trim() && message.embeds.length === 0 && attachments.length === 0

  return (
    <section className={`preview-panel compact-preview preview-theme-${theme}`} aria-label="Prévia enxuta da mensagem">
      <div className="preview-topbar">
        <IconHash size={17} />
        <span>geral</span>
        <Dropdown value={theme} options={themeOptions} onChange={onThemeChange} ariaLabel="Tema da prévia" />
      </div>

      <div ref={canvas} className="chat-canvas">
        <div className="message-row">
          <MessageAvatar name={name} url={message.avatarUrl.trim()} />
          <div className="message-body">
            <div className="message-meta">
              <strong>{name}</strong>
              <span className="bot-badge">BOT</span>
              <time>hoje às {time}</time>
            </div>
            {isEmpty
              ? <p className="preview-empty-hint">Sua mensagem aparece aqui.</p>
              : <div className="message-content markdown-preview">{renderMarkdown(message.content)}</div>}
            {attachments.length ? (
              <div className="attachment-list">
                {attachments.map((attachment) => (
                  <div className="attachment-chip" key={attachment.id}>
                    <IconAttachment size={17} />
                    <AttachmentName name={attachmentUploadName(attachment)} />
                    <small>{Math.max(1, Math.ceil(attachment.file.size / 1024))} KB</small>
                  </div>
                ))}
              </div>
            ) : null}
            {message.embeds.map((embed) => <EmbedPreview embed={embed} key={embed.id} resolveMediaUrl={resolveMediaUrl} />)}
          </div>
        </div>
      </div>
      {resizable && <PreviewHeightGrip canvas={canvas} />}
    </section>
  )
}
