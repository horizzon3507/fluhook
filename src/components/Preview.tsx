import { IconHash, IconMessageChatbot, IconPaperclip } from '@tabler/icons-react'
import type { AttachmentState, EmbedState, MessageState } from '../types'

function renderInline(text: string, keyPrefix: string) {
  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|`[^`]+`|\*[^*]+\*|https?:\/\/[^\s]+)/g
  return text.split(pattern).filter(Boolean).map((part, index) => {
    const key = `${keyPrefix}-${index}`
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={key}>{part.slice(2, -2)}</strong>
    if (part.startsWith('__') && part.endsWith('__')) return <u key={key}>{part.slice(2, -2)}</u>
    if (part.startsWith('~~') && part.endsWith('~~')) return <s key={key}>{part.slice(2, -2)}</s>
    if (part.startsWith('`') && part.endsWith('`')) return <code key={key}>{part.slice(1, -1)}</code>
    if (part.startsWith('*') && part.endsWith('*')) return <em key={key}>{part.slice(1, -1)}</em>
    if (/^https?:\/\//.test(part)) return <a key={key} href={part} target="_blank" rel="noreferrer">{part}</a>
    return part
  })
}

function renderMarkdown(text: string) {
  if (!text.trim()) return null
  return text.split('\n').map((line, index) => (
    <p key={index}>{renderInline(line, `line-${index}`)}</p>
  ))
}

function EmbedPreview({ embed }: { embed: EmbedState }) {
  const fields = embed.fields.filter((field) => field.name.trim() || field.value.trim())
  const hasContent = embed.title.trim() || embed.description.trim() || embed.footerText.trim() || fields.length || embed.imageUrl.trim()
  if (!hasContent) return null

  return (
    <article className="preview-embed" style={{ borderInlineStartColor: embed.color || '#6777f2' }}>
      <div className="preview-embed-main">
        {embed.authorName.trim() ? (
          <div className="preview-embed-author">
            {embed.authorIconUrl.trim() ? <img src={embed.authorIconUrl} alt="" /> : null}
            <span>{embed.authorName}</span>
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
            <img src={embed.imageUrl.replace('attachment://', '/placeholder-')} alt={embed.imageAlt || 'Imagem do embed'} />
          </div>
        ) : null}
        {embed.footerText.trim() || embed.timestamp ? (
          <div className="preview-footer">
            {embed.footerIconUrl.trim() ? <img src={embed.footerIconUrl} alt="" /> : null}
            <span>{[embed.footerText.trim(), embed.timestamp ? new Date(embed.timestamp).toLocaleString('pt-BR') : ''].filter(Boolean).join(' • ')}</span>
          </div>
        ) : null}
      </div>
      {embed.thumbnailUrl.trim() ? <img className="preview-thumbnail" src={embed.thumbnailUrl} alt={embed.thumbnailAlt || 'Miniatura'} /> : null}
    </article>
  )
}

interface PreviewProps {
  message: MessageState
  attachments: AttachmentState[]
}

export function Preview({ message, attachments }: PreviewProps) {
  const name = message.username.trim() || 'webhook'
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date())

  return (
    <section className="preview-panel" aria-label="Prévia da mensagem">
      <div className="preview-topbar">
        <IconHash size={17} />
        <span>geral</span>
        <small>prévia aproximada do Fluxer</small>
      </div>

      <div className="chat-canvas">
        <div className="message-row">
          <div className="avatar-preview">
            {message.avatarUrl.trim() ? <img src={message.avatarUrl} alt="" /> : <span>{name.slice(0, 1).toUpperCase()}</span>}
          </div>
          <div className="message-body">
            <div className="message-meta">
              <strong>{name}</strong>
              <span className="bot-badge"><IconMessageChatbot size={12} /> APP</span>
              <time>hoje às {time}</time>
            </div>
            <div className="message-content">{renderMarkdown(message.content)}</div>
            {attachments.length ? (
              <div className="attachment-list">
                {attachments.map((attachment) => (
                  <div className="attachment-chip" key={attachment.id}>
                    <IconPaperclip size={14} />
                    <span>{attachment.file.name}</span>
                    <small>{Math.ceil(attachment.file.size / 1024)} KB</small>
                  </div>
                ))}
              </div>
            ) : null}
            {message.embeds.map((embed) => <EmbedPreview embed={embed} key={embed.id} />)}
          </div>
        </div>
      </div>
    </section>
  )
}
