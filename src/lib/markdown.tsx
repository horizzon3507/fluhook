import { Fragment, useState, type CSSProperties, type ReactNode } from 'react'
import { IconCheck, IconCopy } from '../DuoIcons'
import { getUnicodeFromShortcode } from '@fluxerjs/util'

interface ListItemNode {
  ordered: boolean
  ordinal: number
  text: string
  children: ListItemNode[]
}

type AlertKind = 'note' | 'tip' | 'important' | 'warning' | 'caution'

type MarkdownBlock =
  | { type: 'text'; text: string }
  | { type: 'heading'; level: 1 | 2 | 3 | 4; text: string }
  | { type: 'subtext'; text: string }
  | { type: 'code'; content: string }
  | { type: 'quote'; children: MarkdownBlock[]; emptyLineCount?: number }
  | { type: 'alert'; kind: AlertKind; children: MarkdownBlock[] }
  | { type: 'spoiler'; children: MarkdownBlock[] }
  | { type: 'list'; items: ListItemNode[] }

const alertMarkerPattern = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:[ \t]+(.*))?$/i
const alertTitles: Record<AlertKind, string> = {
  note: 'Nota',
  tip: 'Dica',
  important: 'Importante',
  warning: 'Aviso',
  caution: 'Atenção',
}

function alertFromLine(line: string): { kind: AlertKind; rest: string } | null {
  const match = line.match(alertMarkerPattern)
  if (!match) return null
  return { kind: match[1].toLowerCase() as AlertKind, rest: match[2] ?? '' }
}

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
  return { type: 'url', start, end: start + linked.length, text: linked, href: linked }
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

  for (const marker of ['***', '**', '__', '~~', '||', '`', '*', '_']) {
    if (!text.startsWith(marker, start)) continue
    const contentStart = start + marker.length
    const contentEnd = closingDelimiter(text, marker, contentStart)
    if (contentEnd === null) continue
    if (marker === '||' && !text.slice(contentStart, contentEnd).trim()) continue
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
    } else if (token.marker === '||') {
      nodes.push(<Spoiler key={key}>{renderInline(token.content, `${key}-inner`, allowLinks)}</Spoiler>)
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

function isBlockSpoilerStart(line: string) {
  const trimmed = line.trimStart()
  return trimmed.startsWith('||') && !trimmed.slice(2).includes('||')
}

function isBlockStart(line: string) {
  return (
    line.trimStart().startsWith('```') ||
    isBlockSpoilerStart(line) ||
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

    if (isBlockSpoilerStart(line)) {
      const blockStart = index
      const start = line.indexOf('||')
      const childLines = [line.slice(start + 2)]
      let end = index + 1
      let foundEnd = false
      let trailing = ''
      while (end < lines.length) {
        const closeAt = lines[end].indexOf('||')
        if (closeAt >= 0) {
          childLines.push(lines[end].slice(0, closeAt))
          trailing = lines[end].slice(closeAt + 2)
          foundEnd = true
          break
        }
        childLines.push(lines[end])
        end += 1
      }
      if (!foundEnd) {
        blocks.push({ type: 'text', text: lines.slice(index, end).join('\n') })
        index = end
        continue
      }
      while (childLines.length && !childLines[0].trim()) childLines.shift()
      while (childLines.length && !childLines[childLines.length - 1].trim()) childLines.pop()
      index = end + 1
      if (!childLines.length) {
        blocks.push({ type: 'text', text: lines.slice(blockStart, index).join('\n') })
        continue
      }
      blocks.push({ type: 'spoiler', children: parseMarkdownBlocks(childLines) })
      if (trailing.trim()) blocks.push({ type: 'text', text: trailing.trimStart() })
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
      const alert = alertFromLine(quoteLines[0])
      if (alert) {
        const alertLines = alert.rest.trim() ? [alert.rest, ...quoteLines.slice(1)] : quoteLines.slice(1)
        blocks.push({ type: 'alert', kind: alert.kind, children: parseMarkdownBlocks(alertLines) })
        continue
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
        {copied ? <IconCheck size={17} /> : <IconCopy size={17} />}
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

function Spoiler({ block = false, children }: { block?: boolean; children: ReactNode }) {
  const [revealed, setRevealed] = useState(false)
  const Wrapper = block ? 'div' : 'span'
  const reveal = () => setRevealed(true)

  return (
    <Wrapper className={block ? 'md-block-spoiler-wrapper' : 'md-spoiler-wrapper'}>
      <Wrapper
        className={block ? 'md-block-spoiler' : 'md-spoiler'}
        data-revealed={revealed ? 'true' : undefined}
        role={revealed ? undefined : 'button'}
        tabIndex={revealed ? -1 : 0}
        aria-label={revealed ? undefined : 'Mostrar spoiler'}
        onClick={revealed ? undefined : reveal}
        onKeyDown={revealed ? undefined : (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          reveal()
        }}
      >
        <Wrapper className="md-spoiler-content" aria-hidden={!revealed} inert={!revealed}>
          {children}
        </Wrapper>
      </Wrapper>
    </Wrapper>
  )
}

function AlertIcon({ kind }: { kind: AlertKind }) {
  const common = {
    viewBox: '0 0 24 24',
    width: '1em',
    height: '1em',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  if (kind === 'note') {
    return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></svg>
  }
  if (kind === 'tip') {
    return <svg {...common}><path d="M9 18h6" /><path d="M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3Z" /></svg>
  }
  if (kind === 'important') {
    return <svg {...common}><path d="M12 3 2.8 19a1.2 1.2 0 0 0 1 1.8h16.4a1.2 1.2 0 0 0 1-1.8L12 3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
  }
  if (kind === 'warning') {
    return <svg {...common}><path d="M8.3 2.8h7.4L21.2 8.3v7.4l-5.5 5.5H8.3l-5.5-5.5V8.3l5.5-5.5Z" /><path d="M12 8v5" /><path d="M12 16h.01" /></svg>
  }
  return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 8v5" /><path d="M12 16h.01" /></svg>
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
    if (block.type === 'spoiler') {
      return <Spoiler block key={key}>{renderBlocks(block.children, `${key}-spoiler`)}</Spoiler>
    }
    if (block.type === 'alert') {
      return (
        <div className={`md-alert md-alert-${block.kind}`} key={key} data-alert={block.kind}>
          <div className="md-alert-title">
            <AlertIcon kind={block.kind} />
            {alertTitles[block.kind]}
          </div>
          {block.children.length ? (
            <div className="md-alert-content">{renderBlocks(block.children, `${key}-alert`)}</div>
          ) : null}
        </div>
      )
    }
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

export function renderMarkdown(text: string) {
  if (!text.trim()) return null
  return renderBlocks(parseMarkdownBlocks(text.split('\n')), 'md')
}

