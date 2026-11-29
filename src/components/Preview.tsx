import { useI18n, useT } from '../lib/i18n'
import { Markdown } from '../lib/markdown'
import type { Embed, MessageDraft } from '../lib/types'
import { toPayload } from '../lib/types'

function intToHex(color?: number): string {
  if (color === undefined) return 'var(--color-border-subtle)'
  return `#${color.toString(16).padStart(6, '0')}`
}

function EmbedView({ embed }: { embed: Embed }) {
  const fields = embed.fields ?? []
  const inlineCount = fields.filter((f) => f.inline).length
  return (
    <div
      className="mt-1 flex max-w-md overflow-hidden rounded-[var(--radius-xs)] bg-[var(--color-surface-2)]"
      style={{ boxShadow: '0 2px 0 var(--color-surface-2-ledge)' }}
    >
      <div
        className="w-1 shrink-0"
        style={{ backgroundColor: intToHex(embed.color) }}
      />
      <div className="flex min-w-0 flex-1 gap-3 px-3.5 py-3">
        <div className="min-w-0 flex-1">
          {embed.author ? (
            <div className="mb-1 flex items-center gap-2">
              {embed.author.icon_url ? (
                <img
                  src={embed.author.icon_url}
                  alt=""
                  className="h-5 w-5 rounded-full object-cover"
                />
              ) : null}
              {embed.author.url ? (
                <a
                  href={embed.author.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="break-anywhere text-[0.85rem] font-semibold text-[var(--color-text-strong)] hover:underline"
                >
                  {embed.author.name}
                </a>
              ) : (
                <span className="break-anywhere text-[0.85rem] font-semibold text-[var(--color-text-strong)]">
                  {embed.author.name}
                </span>
              )}
            </div>
          ) : null}
          {embed.title ? (
            embed.url ? (
              <a
                href={embed.url}
                target="_blank"
                rel="noreferrer noopener"
                className="break-anywhere block text-[0.95rem] font-semibold text-[var(--color-text-accent)] hover:underline"
              >
                {embed.title}
              </a>
            ) : (
              <div className="break-anywhere text-[0.95rem] font-semibold text-[var(--color-text-strong)]">
                {embed.title}
              </div>
            )
          ) : null}
          {embed.description ? (
            <div className="mt-1 text-[0.85rem] text-[var(--color-text-copy)]">
              <Markdown text={embed.description} />
            </div>
          ) : null}
          {fields.length ? (
            <div
              className="mt-2 grid gap-x-3 gap-y-2"
              style={{
                gridTemplateColumns:
                  inlineCount > 1 ? 'repeat(auto-fit, minmax(120px, 1fr))' : '1fr',
              }}
            >
              {fields.map((f, i) => (
                <div key={i} className={f.inline ? '' : 'col-span-full'}>
                  <div className="text-[0.72rem] font-semibold uppercase tracking-wide text-[var(--color-text-faint)]">
                    {f.name}
                  </div>
                  <div className="text-[0.85rem] text-[var(--color-text-copy)]">
                    <Markdown text={f.value} />
                  </div>
                </div>
              ))}
            </div>
          ) : null}
          {embed.image?.url ? (
            <img
              src={embed.image.url}
              alt=""
              className="mt-2 max-h-64 w-auto rounded-[var(--radius-xs)] object-cover"
            />
          ) : null}
          {embed.footer?.text || embed.timestamp ? (
            <div className="mt-2 flex items-center gap-1.5 text-[0.72rem] text-[var(--color-text-faint)]">
              {embed.footer?.icon_url ? (
                <img
                  src={embed.footer.icon_url}
                  alt=""
                  className="h-4 w-4 rounded-full object-cover"
                />
              ) : null}
              {embed.footer?.text ? <span>{embed.footer.text}</span> : null}
              {embed.footer?.text && embed.timestamp ? <span>•</span> : null}
              {embed.timestamp ? (
                <span>{new Date(embed.timestamp).toLocaleString(document.documentElement.lang || undefined)}</span>
              ) : null}
            </div>
          ) : null}
        </div>
        {embed.thumbnail?.url ? (
          <img
            src={embed.thumbnail.url}
            alt=""
            className="h-16 w-16 shrink-0 rounded-[var(--radius-xs)] object-cover"
          />
        ) : null}
      </div>
    </div>
  )
}

function Avatar({ url, name }: { url?: string; name: string }) {
  if (url) {
    return (
      <img
        src={url}
        alt=""
        className="h-10 w-10 shrink-0 rounded-full object-cover"
      />
    )
  }
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-face)] text-sm font-bold text-[var(--color-accent-on)]">
      {name.slice(0, 2).toUpperCase() || 'FH'}
    </div>
  )
}

export function Preview({ draft }: { draft: MessageDraft }) {
  const t = useT()
  const { lang } = useI18n()
  const payload = toPayload(draft)
  const name = payload.username?.trim() || 'fluhook'
  const now = new Date()
  const time = now.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })
  const empty = !payload.content && !payload.embeds?.length

  return (
    <div className="flex gap-3 px-4 py-3">
      <Avatar url={payload.avatar_url} name={name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-[var(--color-text-strong)]">
            {name}
          </span>
          <span className="rounded bg-[var(--color-accent-face)] px-1 py-px text-[0.62rem] font-bold uppercase tracking-wide text-[var(--color-accent-on)]">
            App
          </span>
          <span className="text-[0.72rem] text-[var(--color-text-faint)]">
            {t('preview.today')} {time}
          </span>
        </div>
        {empty ? (
          <div className="mt-0.5 text-[0.95rem] italic text-[var(--color-text-faint)]">
            {t('preview.empty')}
          </div>
        ) : (
          <>
            {payload.content ? (
              <div className="mt-0.5 text-[0.95rem] text-[var(--color-text-copy)]">
                <Markdown text={payload.content} />
              </div>
            ) : null}
            {payload.embeds?.map((embed, i) => (
              <EmbedView key={i} embed={embed} />
            ))}
          </>
        )}
      </div>
    </div>
  )
}
