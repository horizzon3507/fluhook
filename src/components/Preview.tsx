import { IconHash, IconPaperclip } from '@tabler/icons-react'
import { attachmentUploadName } from '../lib/payload'
import { renderMarkdown } from '../lib/markdown'
import { useAttachmentPreviewUrls } from '../lib/useAttachmentPreviewUrls'
import type { AttachmentState, EmbedState, MessageState, PreviewTheme } from '../types'
import { Dropdown } from './Dropdown'

const themeOptions: Array<{ value: PreviewTheme; label: string }> = [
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
    <article className="preview-embed" style={{ borderInlineStartColor: embed.color || '#6777f2' }}>
      <div className="preview-embed-main">
        {embed.authorName.trim() ? (
          <div className="preview-embed-author">
            {embed.authorIconUrl.trim() ? <img src={embed.authorIconUrl} alt="" /> : null}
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
            <img src={resolveMediaUrl(embed.imageUrl.trim())} alt={embed.imageAlt || 'Imagem do embed'} />
          </div>
        ) : null}
        {embed.footerText.trim() || embed.timestamp ? (
          <div className="preview-footer">
            {embed.footerIconUrl.trim() ? <img src={embed.footerIconUrl} alt="" /> : null}
            <span>{[embed.footerText.trim(), embed.timestamp ? new Date(embed.timestamp).toLocaleString('pt-BR') : ''].filter(Boolean).join(' • ')}</span>
          </div>
        ) : null}
      </div>
      {embed.thumbnailUrl.trim() ? <img className="preview-thumbnail" src={resolveMediaUrl(embed.thumbnailUrl.trim())} alt={embed.thumbnailAlt || 'Miniatura'} /> : null}
    </article>
  )
}

interface PreviewProps {
  message: MessageState
  attachments: AttachmentState[]
  theme: PreviewTheme
  onThemeChange: (theme: PreviewTheme) => void
}

export function Preview({ message, attachments, theme, onThemeChange }: PreviewProps) {
  const resolveMediaUrl = useAttachmentPreviewUrls(attachments)
  const name = message.username.trim() || 'webhook'
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date())

  return (
    <section className={`preview-panel compact-preview preview-theme-${theme}`} aria-label="Prévia enxuta da mensagem">
      <div className="preview-topbar">
        <IconHash size={17} />
        <span>geral</span>
        <Dropdown value={theme} options={themeOptions} onChange={onThemeChange} ariaLabel="Tema da prévia" />
      </div>

      <div className="chat-canvas">
        <div className="message-row">
          <div className="avatar-preview">
            {message.avatarUrl.trim() ? <img src={message.avatarUrl} alt="" /> : <span>{name.slice(0, 1).toUpperCase()}</span>}
          </div>
          <div className="message-body">
            <div className="message-meta">
              <strong>{name}</strong>
              <span className="bot-badge">BOT</span>
              <time>hoje às {time}</time>
            </div>
            <div className="message-content markdown-preview">{renderMarkdown(message.content)}</div>
            {attachments.length ? (
              <div className="attachment-list">
                {attachments.map((attachment) => (
                  <div className="attachment-chip" key={attachment.id}>
                    <IconPaperclip size={14} />
                    <span>{attachmentUploadName(attachment)}</span>
                    <small>{Math.max(1, Math.ceil(attachment.file.size / 1024))} KB</small>
                  </div>
                ))}
              </div>
            ) : null}
            {message.embeds.map((embed) => <EmbedPreview embed={embed} key={embed.id} resolveMediaUrl={resolveMediaUrl} />)}
          </div>
        </div>
      </div>
    </section>
  )
}
