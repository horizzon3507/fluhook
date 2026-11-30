import { useState, type ReactNode } from 'react'

// Minimal Fluxer-flavoured markdown: headings, bold, italic, underline,
// strikethrough, spoilers, inline/code blocks, links, blockquotes, lists,
// unicode emojis (rendered as twemoji, like Fluxer) and custom emojis.

const UNICODE_EMOJI =
  /^(?:\p{Extended_Pictographic}(?:\uFE0F|\u20E3)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\u20E3)?)*|[\u{1F1E6}-\u{1F1FF}]{2}|\p{Emoji}\uFE0F)/u

const CUSTOM_EMOJI = /^<(a?):([a-zA-Z0-9_]{2,32}):(\d{17,20})>/

function emojiCodePoints(text: string): string {
  const out: string[] = []
  for (const ch of text) {
    const cp = ch.codePointAt(0)!
    if (cp === 0xfe0f) continue
    out.push(cp.toString(16))
  }
  return out.join('-')
}

function twemojiUrl(emoji: string): string {
  return `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.0.3/assets/72x72/${emojiCodePoints(emoji)}.png`
}

function customEmojiUrl(id: string, animated: boolean): string {
  return `https://cdn.discordapp.com/emojis/${id}.${animated ? 'gif' : 'webp'}`
}

export function isOnlyEmojis(text: string): boolean {
  const rest = text
    .replace(/<a?:[a-zA-Z0-9_]{2,32}:\d{17,20}>/g, '')
    .replace(
      /\p{Extended_Pictographic}(?:\uFE0F|\u20E3)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\u20E3)?)*|[\u{1F1E6}-\u{1F1FF}]{2}|\p{Emoji}\uFE0F?/gu,
      '',
    )
  return rest.trim() === '' && text.trim() !== ''
}

function UnicodeEmoji({
  emoji,
  jumbo,
  k,
}: {
  emoji: string
  jumbo: boolean
  k: string
}) {
  return (
    <img
      key={k}
      src={twemojiUrl(emoji)}
      alt={emoji}
      draggable={false}
      className={`inline-block select-none align-[-0.3em] ${
        jumbo ? 'h-11 w-11' : 'h-[1.3em] w-[1.3em]'
      }`}
    />
  )
}

function CustomEmoji({
  name,
  id,
  animated,
  jumbo,
  k,
}: {
  name: string
  id: string
  animated: boolean
  jumbo: boolean
  k: string
}) {
  return (
    <img
      key={k}
      src={customEmojiUrl(id, animated)}
      alt={`:${name}:`}
      title={`:${name}:`}
      draggable={false}
      className={`inline-block select-none align-[-0.35em] object-contain ${
        jumbo ? 'h-11' : 'h-[1.45em]'
      }`}
    />
  )
}

function inlineNodes(text: string, keyBase: string, jumbo = false): ReactNode[] {
  const nodes: ReactNode[] = []
  let i = 0
  let key = 0
  let buffer = ''
  const flush = () => {
    if (buffer) {
      nodes.push(buffer)
      buffer = ''
    }
  }

  const pushLink = (label: string, href: string) => {
    flush()
    nodes.push(
      <a
        key={`${keyBase}-${key++}`}
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className="text-[var(--color-text-accent)] hover:underline"
      >
        {inlineNodes(label, `${keyBase}-l${key}`)}
      </a>,
    )
  }

  while (i < text.length) {
    const rest = text.slice(i)

    const link = rest.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/)
    if (link) {
      pushLink(link[1], link[2])
      i += link[0].length
      continue
    }

    const bare = rest.match(/^(https?:\/\/[^\s<]+)/)
    if (bare) {
      flush()
      nodes.push(
        <a
          key={`${keyBase}-${key++}`}
          href={bare[1]}
          target="_blank"
          rel="noreferrer noopener"
          className="text-[var(--color-text-accent)] hover:underline"
        >
          {bare[1]}
        </a>,
      )
      i += bare[0].length
      continue
    }

    const customEmoji = rest.match(CUSTOM_EMOJI)
    if (customEmoji) {
      flush()
      nodes.push(
        <CustomEmoji
          k={`${keyBase}-${key++}`}
          name={customEmoji[2]}
          id={customEmoji[3]}
          animated={customEmoji[1] === 'a'}
          jumbo={jumbo}
        />,
      )
      i += customEmoji[0].length
      continue
    }

    const unicodeEmoji = rest.match(UNICODE_EMOJI)
    if (unicodeEmoji) {
      flush()
      nodes.push(
        <UnicodeEmoji
          k={`${keyBase}-${key++}`}
          emoji={unicodeEmoji[0]}
          jumbo={jumbo}
        />,
      )
      i += unicodeEmoji[0].length
      continue
    }

    const inline = rest.match(
      /^(\*\*\*|___|__|\*\*|~~|\*|_|\|\||`)(.+?)\1/s,
    )
    if (inline) {
      flush()
      const [, mark, inner] = inline
      const children = inlineNodes(inner, `${keyBase}-i${key}`)
      const k = `${keyBase}-${key++}`
      if (mark === '***' || mark === '___')
        nodes.push(
          <strong key={k}>
            <em>{children}</em>
          </strong>,
        )
      else if (mark === '**')
        nodes.push(<strong key={k}>{children}</strong>)
      else if (mark === '__') nodes.push(<u key={k}>{children}</u>)
      else if (mark === '*' || mark === '_')
        nodes.push(<em key={k}>{children}</em>)
      else if (mark === '~~') nodes.push(<s key={k}>{children}</s>)
      else if (mark === '`')
        nodes.push(
          <code
            key={k}
            className="rounded bg-[var(--color-surface-0)] px-1 py-0.5 font-mono text-[0.85em] text-[var(--color-text-copy)]"
          >
            {inner}
          </code>,
        )
      else if (mark === '||') nodes.push(<Spoiler key={k}>{children}</Spoiler>)
      i += inline[0].length
      continue
    }

    buffer += text[i]
    i += 1
  }
  flush()
  return nodes
}

function Spoiler({ children }: { children: ReactNode }) {
  const [revealed, setRevealed] = useState(false)
  return (
    <button
      type="button"
      onClick={() => setRevealed(true)}
      className={
        revealed
          ? 'rounded bg-[var(--color-surface-0)] px-1 cursor-text'
          : 'rounded bg-[var(--color-surface-4)] px-1 text-transparent select-none cursor-pointer [&_*]:text-transparent'
      }
    >
      {children}
    </button>
  )
}

function renderBlock(line: string, key: string, jumbo = false): ReactNode {
  const heading = line.match(/^(#{1,3})\s+(.*)/)
  if (heading) {
    const level = heading[1].length
    const size =
      level === 1
        ? 'text-xl font-bold mt-3 mb-1'
        : level === 2
          ? 'text-lg font-bold mt-2.5 mb-1'
          : 'text-base font-bold mt-2 mb-0.5'
    return (
      <div key={key} className={`${size} text-[var(--color-text-strong)]`}>
        {inlineNodes(heading[2], key)}
      </div>
    )
  }
  if (/^-\s+/.test(line) || /^\*\s+/.test(line)) {
    return (
      <div key={key} className="flex gap-2 pl-1">
        <span className="text-[var(--color-text-faint)]">•</span>
        <span>{inlineNodes(line.slice(2), key)}</span>
      </div>
    )
  }
  if (jumbo) {
    return <div key={key}>{inlineNodes(line, key, true) || <br />}</div>
  }
  return <div key={key}>{inlineNodes(line, key) || <br />}</div>
}

export function Markdown({ text }: { text: string }) {
  const jumbo = isOnlyEmojis(text)
  const blocks: ReactNode[] = []
  const lines = text.split('\n')
  let i = 0
  let key = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim()
      const buf: string[] = []
      i += 1
      while (i < lines.length && !lines[i].startsWith('```')) {
        buf.push(lines[i])
        i += 1
      }
      i += 1
      blocks.push(
        <pre
          key={`b${key++}`}
          className="my-1 overflow-x-auto rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] p-2.5 font-mono text-[0.8125rem] leading-relaxed text-[var(--color-text-copy)]"
        >
          {lang ? (
            <span className="mb-1 block text-[0.7rem] uppercase tracking-wide text-[var(--color-text-faint)]">
              {lang}
            </span>
          ) : null}
          {buf.join('\n')}
        </pre>,
      )
      continue
    }
    if (/^>\s?/.test(line)) {
      const buf: string[] = []
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''))
        i += 1
      }
      blocks.push(
        <div
          key={`b${key++}`}
          className="my-0.5 border-l-2 border-[var(--color-border-subtle)] pl-3 text-[var(--color-text-muted)]"
        >
          {buf.map((l, j) => renderBlock(l, `q${key}-${j}`))}
        </div>,
      )
      continue
    }
    if (line.startsWith('-# ')) {
      blocks.push(
        <div
          key={`b${key++}`}
          className="text-[0.8rem] text-[var(--color-text-faint)]"
        >
          {inlineNodes(line.slice(3), `b${key}`)}
        </div>,
      )
      i += 1
      continue
    }
    blocks.push(renderBlock(line, `b${key++}`, jumbo))
    i += 1
  }
  return <div className="break-anywhere leading-[1.45]">{blocks}</div>
}
