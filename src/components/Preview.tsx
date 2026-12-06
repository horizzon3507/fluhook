import { Fragment, useState, type CSSProperties, type ReactNode } from 'react'
import { IconCheck, IconCopy, IconHash, IconMessageChatbot, IconPaperclip } from '@tabler/icons-react'
import { getUnicodeFromShortcode } from '@fluxerjs/util'
import type { AttachmentState, EmbedState, MessageState, PreviewTheme } from '../types'

interface ListItemNode {
  ordered: boolean
  ordinal: number
  text: string
  children: ListItemNode[]
}

type MarkdownBlock =
  | { type: 'text'; text: string }
  | { type: 'heading'; level: 1 | 2 | 3 | 4; text: string }
  | { type: 'subtext'; text: string }
  | { type: 'code'; content: string }
  | { type: 'quote'; children: MarkdownBlock[]; emptyLineCount?: number }
  | { type: 'list'; items: ListItemNode[] }

type InlineToken =
  | { type: 'masked-link'; start: number; end: number; label: string; url: string }
  | { type: 'url'; start: number; end: number; text: string; href: string }
  | { type: 'custom-emoji'; start: number; end: number; name: string; id: string; animated: boolean }
  | { type: 'unicode-emoji'; start: number; end: number; emoji: string }
  | { type: 'format'; start: number; end: number; marker: string; content: string }

function parseMaskedLinkAt(text: string, start: number): InlineToken | null {
  if (text[start] !== '[') return null
  const labelEnd = text.indexOf(']', start + 1)
  if (labelEnd <= start + 1 || text[labelEnd + 1] !== '(') return null

  const urlStart = labelEnd + 2
  if (text[urlStart] === '<') {
    const urlEnd = text.indexOf('>', urlStart + 1)
    if (urlEnd <= urlStart + 1 || text[urlEnd + 1] !== ')') return null
    const label = text.slice(start + 1, labelEnd)
    const url = text.slice(urlStart + 1, urlEnd)
    if (!label.trim() || label.includes('\n') || !/^https?:\/\//.test(url)) return null
    return { type: 'masked-link', start, end: urlEnd + 2, label, url }
  }

  let nestedParens = 0
  for (let index = urlStart; index < text.length; index += 1) {
    const char = text[index]
    if (/\s/.test(char)) return null
    if (char === '(') nestedParens += 1
    if (char !== ')') continue
    if (nestedParens > 0) {
      nestedParens -= 1
      continue
    }
    const label = text.slice(start + 1, labelEnd)
    const url = text.slice(urlStart, index)
    if (!label.trim() || label.includes('\n') || !/^https?:\/\//.test(url)) return null
    return { type: 'masked-link', start, end: index + 1, label, url }
  }
  return null
}

function parseBareUrlAt(text: string, start: number): InlineToken | null {
  if (text[start] === '<') {
    const close = text.indexOf('>', start + 1)
    if (close > start + 1) {
      const wrapped = text.slice(start + 1, close)
      if (/^https?:\/\/[^\n<>]+$/.test(wrapped)) {
        const secondUrlAt = wrapped.search(/\s+https?:\/\//)
        if (secondUrlAt > 0) {
          const firstUrl = wrapped.slice(0, secondUrlAt)
          return { type: 'url', start, end: start + 1 + firstUrl.length, text: firstUrl, href: firstUrl }
        }
        return { type: 'url', start, end: close + 1, text: wrapped, href: wrapped }
      }
    }
  }

  const protocolLength = text.startsWith('https://', start) ? 8 : text.startsWith('http://', start) ? 7 : 0
  if (!protocolLength) return null

  let end = start
  while (end < text.length && !/\s/.test(text[end]) && text[end] !== '<') end += 1

  const raw = text.slice(start, end)
  let linked = raw
  while (/[.,!?;:>"'’]$/.test(linked)) linked = linked.slice(0, -1)
  while (linked.endsWith(')')) {
    const opens = linked.split('(').length - 1
    const closes = linked.split(')').length - 1
    if (closes <= opens) break
    linked = linked.slice(0, -1)
  }

  if (linked.length <= protocolLength) return null

  let tokenEnd = start + linked.length
  if (text[tokenEnd] === '>') {
    const open = text.lastIndexOf('<', start)
    const previousClose = text.lastIndexOf('>', start)
    const firstWord = open >= 0 ? text.slice(open + 1, start).trim().split(/\s+/)[0] : ''
    if (open > previousClose && /^https?:\/\/\S+$/.test(firstWord)) tokenEnd += 1
  }

  return { type: 'url', start, end: tokenEnd, text: linked, href: linked }
}

function parseCustomEmojiAt(text: string, start: number): InlineToken | null {
  const animated = text.startsWith('<a:', start)
  const prefixLength = animated ? 3 : text.startsWith('<:', start) ? 2 : 0
  if (!prefixLength) return null

  const end = text.indexOf('>', start + prefixLength)
  if (end < 0) return null
  const body = text.slice(start + prefixLength, end)
  const match = body.match(/^([A-Za-z0-9_-]{2,32}):(\d+)$/)
  if (!match) return null
  return { type: 'custom-emoji', start, end: end + 1, name: match[1], id: match[2], animated }
}

function parseUnicodeEmojiAt(text: string, start: number): InlineToken | null {
  if (text[start] !== ':') return null
  const end = text.indexOf(':', start + 1)
  if (end <= start + 1 || end - start > 64) return null
  const name = text.slice(start + 1, end)
  if (!/^[A-Za-z0-9_+-]+$/.test(name)) return null
  const emoji = getUnicodeFromShortcode(name)
  if (typeof emoji !== 'string') return null
  return { type: 'unicode-emoji', start, end: end + 1, emoji }
}

function closingDelimiter(text: string, marker: string, contentStart: number) {
  const end = text.indexOf(marker, contentStart)
  if (end <= contentStart) return null
  const multiline = marker === '***' || marker === '**' || marker === '__' || marker === '~~'
  if (!multiline && text.slice(contentStart, end).includes('\n')) return null
  return end
}

function inlineTokenAt(text: string, start: number, allowLinks: boolean): InlineToken | null {
  if (allowLinks) {
    const maskedLink = parseMaskedLinkAt(text, start)
    if (maskedLink) return maskedLink

    const bareUrl = parseBareUrlAt(text, start)
    if (bareUrl) return bareUrl
  }

  const customEmoji = parseCustomEmojiAt(text, start)
  if (customEmoji) return customEmoji

  const unicodeEmoji = parseUnicodeEmojiAt(text, start)
  if (unicodeEmoji) return unicodeEmoji

  for (const marker of ['***', '**', '__', '~~', '`', '*', '_']) {
    if (!text.startsWith(marker, start)) continue
    const contentStart = start + marker.length
    const contentEnd = closingDelimiter(text, marker, contentStart)
    if (contentEnd === null) continue
    return {
      type: 'format',
      start,
      end: contentEnd + marker.length,
      marker,
      content: text.slice(contentStart, contentEnd),
    }
  }
  return null
}

function nextInlineToken(text: string, start: number, allowLinks: boolean) {
  for (let index = start; index < text.length; index += 1) {
    const token = inlineTokenAt(text, index, allowLinks)
    if (token) return token
  }
  return null
}

function renderInline(text: string, keyPrefix: string, allowLinks = true): ReactNode[] {
  const nodes: ReactNode[] = []
  let cursor = 0

  while (cursor < text.length) {
    const token = nextInlineToken(text, cursor, allowLinks)
    if (!token) break
    if (token.start > cursor) nodes.push(text.slice(cursor, token.start))
    const key = `${keyPrefix}-${nodes.length}`

    if (token.type === 'masked-link') {
      nodes.push(<a className="md-link" key={key} href={token.url} target="_blank" rel="noreferrer">{renderInline(token.label, `${key}-label`, false)}</a>)
    } else if (token.type === 'url') {
      nodes.push(<a className="md-link" key={key} href={token.href} target="_blank" rel="noreferrer">{token.text}</a>)
    } else if (token.type === 'custom-emoji') {
      nodes.push(
        <img
          className="md-custom-emoji"
          key={key}
          src={`https://fluxerusercontent.com/emojis/${token.id}.${token.animated ? 'gif' : 'webp'}?size=32`}
          alt={`:${token.name}:`}
          title={`:${token.name}:`}
          loading="lazy"
          draggable={false}
        />,
      )
    } else if (token.type === 'unicode-emoji') {
      nodes.push(<span className="md-emoji" key={key}>{token.emoji}</span>)
    } else if (token.marker === '***') {
      nodes.push(<strong key={key}><em>{renderInline(token.content, `${key}-inner`, allowLinks)}</em></strong>)
    } else if (token.marker === '**') {
      nodes.push(<strong key={key}>{renderInline(token.content, `${key}-inner`, allowLinks)}</strong>)
    } else if (token.marker === '__') {
      nodes.push(<u key={key}>{renderInline(token.content, `${key}-inner`, allowLinks)}</u>)
    } else if (token.marker === '~~') {
      nodes.push(<s key={key}>{renderInline(token.content, `${key}-inner`, allowLinks)}</s>)
    } else if (token.marker === '`') {
      nodes.push(<code className="md-inline-code" key={key}>{token.content}</code>)
    } else if (token.marker === '*') {
      nodes.push(<em key={key}>{renderInline(token.content, `${key}-inner`, allowLinks)}</em>)
    } else if (token.marker === '_') {
      nodes.push(<em key={key}>{renderInline(token.content, `${key}-inner`, allowLinks)}</em>)
    }
    cursor = token.end
  }

  if (cursor < text.length) nodes.push(text.slice(cursor))
  return nodes
}

const unorderedListPattern = /^([ \t]*)[-*]\s+(.+)$/
const orderedListPattern = /^([ \t]*)(\d+)\.\s+(.+)$/

function listItemFromLine(line: string) {
  const unordered = line.match(unorderedListPattern)
  if (unordered) {
    return { indent: unordered[1].replace(/\t/g, '  ').length, ordered: false, ordinal: 1, text: unordered[2] }
  }
  const ordered = line.match(orderedListPattern)
  if (ordered) {
    return { indent: ordered[1].replace(/\t/g, '  ').length, ordered: true, ordinal: Number(ordered[2]), text: ordered[3] }
  }
  return null
}

function buildListTree(lines: string[]): ListItemNode[] {
  const root: ListItemNode[] = []
  const stack: Array<{ indent: number; item: ListItemNode }> = []

  for (const line of lines) {
    const parsed = listItemFromLine(line)
    if (!parsed) {
      const continuation = line.trimStart()
      if (continuation && stack.length) stack[stack.length - 1].item.text += `\n${continuation}`
      continue
    }
    const item: ListItemNode = {
      ordered: parsed.ordered,
      ordinal: parsed.ordinal,
      text: parsed.text,
      children: [],
    }

    while (stack.length && parsed.indent <= stack[stack.length - 1].indent) stack.pop()
    if (stack.length) stack[stack.length - 1].item.children.push(item)
    else root.push(item)
    stack.push({ indent: parsed.indent, item })
  }

  return root
}

function isQuoteLine(line: string) {
  return /^[ \t]*> /.test(line)
}

function stripQuoteMarker(line: string) {
  return line.replace(/^[ \t]*> /, '')
}

function isBlockStart(line: string) {
  return (
    line.trimStart().startsWith('```') ||
    /^#{1,4}\s+/.test(line) ||
    /^-#\s+/.test(line) ||
    isQuoteLine(line) ||
    /^[ \t]*>>> /.test(line) ||
    Boolean(listItemFromLine(line))
  )
}

function parseMarkdownBlocks(lines: string[]): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = []
  let index = 0

  while (index < lines.length) {
    const line = lines[index]

    if (!line.trim()) {
      let blankCount = 0
      while (index + blankCount < lines.length && !lines[index + blankCount].trim()) blankCount += 1
      const nextLine = lines[index + blankCount]
      const previous = blocks[blocks.length - 1]
      if (nextLine && blocks.length && !/^#{1,4}\s+/.test(nextLine) && previous?.type !== 'heading') {
        blocks.push({ type: 'text', text: '\n'.repeat(blankCount) })
      }
      index += blankCount
      continue
    }

    const fence = line.trimStart().match(/^`{3,}/)?.[0]
    if (fence) {
      const afterOpening = line.trimStart().slice(fence.length)
      const inlineClose = afterOpening.indexOf(fence)
      if (inlineClose >= 0) {
        const inlineContent = afterOpening.slice(0, inlineClose)
        const trailing = afterOpening.slice(inlineClose + fence.length)
        if (inlineContent.trim()) {
          blocks.push({ type: 'code', content: inlineContent })
          if (trailing.trim()) blocks.push({ type: 'text', text: `${trailing}\n` })
          index += 1
          continue
        }
      } else {
        const content: string[] = []
        index += 1
        while (index < lines.length && !lines[index].trimStart().startsWith('```')) {
          content.push(lines[index])
          index += 1
        }
        if (index < lines.length) index += 1
        blocks.push({ type: 'code', content: content.join('\n') })
        continue
      }
    }

    const heading = line.match(/^(#{1,4})\s+(.+)$/)
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length as 1 | 2 | 3 | 4, text: heading[2] })
      index += 1
      continue
    }

    const subtext = line.match(/^-#\s+(.+)$/)
    if (subtext) {
      blocks.push({ type: 'subtext', text: subtext[1] })
      index += 1
      continue
    }

    const multiQuote = line.match(/^[ \t]*>>> (.*)$/)
    if (multiQuote) {
      const quoteLines = [multiQuote[1], ...lines.slice(index + 1)]
      const children = parseMarkdownBlocks(quoteLines)
      blocks.push({ type: 'quote', children, emptyLineCount: children.length ? undefined : quoteLines.length })
      index = lines.length
      continue
    }

    if (isQuoteLine(line)) {
      const quoteLines: string[] = []
      while (index < lines.length && isQuoteLine(lines[index])) {
        quoteLines.push(stripQuoteMarker(lines[index]))
        index += 1
      }
      const children = parseMarkdownBlocks(quoteLines)
      blocks.push({ type: 'quote', children, emptyLineCount: children.length ? undefined : quoteLines.length })
      continue
    }

    if (listItemFromLine(line)) {
      const listLines: string[] = []
      while (index < lines.length) {
        const listLine = lines[index]
        const continuation = listLines.length > 0 && /^[ \t]+\S/.test(listLine) && !listLine.trimStart().startsWith('```') && !/^[ \t]*>>> /.test(listLine) && !/^#{1,4}\s+/.test(listLine.trimStart()) && !isQuoteLine(listLine)
        if (!listItemFromLine(listLine) && !continuation) break
        listLines.push(listLine)
        index += 1
      }
      blocks.push({ type: 'list', items: buildListTree(listLines) })
      continue
    }

    let text = line
    index += 1
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
      text += `\n${lines[index]}`
      index += 1
    }
    if (index < lines.length) {
      const nextLine = lines[index]
      const nextIsHeading = /^#{1,4}\s+/.test(nextLine)
      const nextIsQuote = isQuoteLine(nextLine) || /^[ \t]*>>> /.test(nextLine)
      if (!nextLine.trim() || (!nextIsHeading && !nextIsQuote)) text += '\n'
    }
    blocks.push({ type: 'text', text })
  }

  return blocks
}

function CopyableCodeBlock({ content }: { content: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      // A prévia continua funcional em navegadores que bloqueiam clipboard sem gesto/permissão.
    }
  }

  return (
    <div className="md-code-container">
      <button type="button" className="md-code-copy" onClick={copy} aria-label={copied ? 'Código copiado' : 'Copiar código'}>
        {copied ? <IconCheck size={15} /> : <IconCopy size={15} />}
      </button>
      <pre><code>{content}</code></pre>
    </div>
  )
}

function renderListItems(items: ListItemNode[], keyPrefix: string): ReactNode {
  const groups: Array<{ ordered: boolean; items: ListItemNode[] }> = []
  for (const item of items) {
    const last = groups[groups.length - 1]
    if (last?.ordered === item.ordered) last.items.push(item)
    else groups.push({ ordered: item.ordered, items: [item] })
  }

  return groups.map((group, groupIndex) => {
    const firstOrdinal = group.items[0]?.ordinal ?? 1
    const largest = Math.max(firstOrdinal, firstOrdinal + group.items.length - 1)
    const style = { '--total-characters': String(largest).length } as CSSProperties
    const content = group.items.map((item, itemIndex) => (
      <li key={`${keyPrefix}-${groupIndex}-${itemIndex}`}>
        {renderInline(item.text, `${keyPrefix}-${groupIndex}-${itemIndex}`)}
        {item.children.length ? renderListItems(item.children, `${keyPrefix}-${groupIndex}-${itemIndex}-child`) : null}
      </li>
    ))

    return group.ordered ? (
      <ol key={`${keyPrefix}-ol-${groupIndex}`} start={firstOrdinal} style={style}>{content}</ol>
    ) : (
      <ul key={`${keyPrefix}-ul-${groupIndex}`}>{content}</ul>
    )
  })
}

function renderBlocks(blocks: MarkdownBlock[], keyPrefix: string): ReactNode[] {
  return blocks.map((block, index) => {
    const key = `${keyPrefix}-${index}`
    if (block.type === 'text') return <Fragment key={key}>{renderInline(block.text, key)}</Fragment>
    if (block.type === 'heading') {
      const Tag = `h${block.level}` as 'h1' | 'h2' | 'h3' | 'h4'
      return <Tag key={key}>{renderInline(block.text, key)}</Tag>
    }
    if (block.type === 'subtext') return <small key={key}>{renderInline(block.text, key)}</small>
    if (block.type === 'code') return <CopyableCodeBlock content={block.content} key={key} />
    if (block.type === 'quote') {
      return (
        <div className="md-quote" key={key}>
          <div className="md-quote-divider" />
          <blockquote>
            {block.children.length ? renderBlocks(block.children, `${key}-quote`) : (
              <span
                className="md-quote-empty"
                style={{ '--blockquote-empty-content-min-height': `${Math.max(1, Math.min(block.emptyLineCount ?? 1, 100)) * 1.5}em` } as CSSProperties}
                aria-hidden="true"
              />
            )}
          </blockquote>
        </div>
      )
    }
    return <div className="md-list" key={key}>{renderListItems(block.items, key)}</div>
  })
}

function renderMarkdown(text: string) {
  if (!text.trim()) return null
  return renderBlocks(parseMarkdownBlocks(text.split('\n')), 'md')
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
  theme: PreviewTheme
  onThemeChange: (theme: PreviewTheme) => void
}

const themeOptions: Array<{ value: PreviewTheme; label: string }> = [
  { value: 'light', label: 'light' },
  { value: 'dark', label: 'dark' },
  { value: 'dark-legacy', label: 'dark legacy' },
  { value: 'midnight', label: 'midnight' },
]

export function Preview({ message, attachments, theme, onThemeChange }: PreviewProps) {
  const name = message.username.trim() || 'webhook'
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date())

  return (
    <section className={`preview-panel preview-theme-${theme}`} aria-label="Prévia da mensagem">
      <div className="preview-topbar">
        <IconHash size={17} />
        <span>geral</span>
        <small>prévia aproximada do Fluxer</small>
        <label className="preview-theme-picker">
          <span>tema</span>
          <select value={theme} onChange={(event) => onThemeChange(event.target.value as PreviewTheme)}>
            {themeOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
          </select>
        </label>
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
            <div className="message-content markdown-preview">{renderMarkdown(message.content)}</div>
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
