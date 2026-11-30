export interface EmbedField {
  name: string
  value: string
  inline?: boolean
}

export interface Embed {
  title?: string
  url?: string
  description?: string
  color?: number
  author?: {
    name: string
    url?: string
    icon_url?: string
  }
  footer?: {
    text: string
    icon_url?: string
  }
  image?: { url: string }
  thumbnail?: { url: string }
  fields?: EmbedField[]
  timestamp?: string
}

export interface WebhookMessage {
  content?: string
  username?: string
  avatar_url?: string
  embeds?: Embed[]
}

export interface EmbedDraft extends Embed {
  id: string
}

export interface MessageDraft {
  content: string
  username: string
  avatarUrl: string
  embeds: EmbedDraft[]
}

export interface Workspace {
  id: string
  name: string
  draft: MessageDraft
}

export const emptyDraft = (): MessageDraft => ({
  content: '',
  username: '',
  avatarUrl: '',
  embeds: [],
})

let counter = 0
export const newId = () =>
  `e${Date.now().toString(36)}${(counter++).toString(36)}`

export function toPayload(draft: MessageDraft): WebhookMessage {
  const payload: WebhookMessage = {}
  if (draft.content.trim()) payload.content = draft.content
  if (draft.username.trim()) payload.username = draft.username
  if (draft.avatarUrl.trim()) payload.avatar_url = draft.avatarUrl
  const embeds = draft.embeds
    .map(({ id: _id, ...embed }) => cleanEmbed(embed))
    .filter((embed) => Object.keys(embed).length > 0)
  if (embeds.length) payload.embeds = embeds
  return payload
}

function cleanEmbed(embed: Embed): Embed {
  const out: Embed = {}
  if (embed.title?.trim()) out.title = embed.title
  if (embed.url?.trim()) out.url = embed.url
  if (embed.description?.trim()) out.description = embed.description
  if (embed.color !== undefined) out.color = embed.color
  if (embed.author?.name.trim()) {
    out.author = { name: embed.author.name }
    if (embed.author.url?.trim()) out.author.url = embed.author.url
    if (embed.author.icon_url?.trim()) out.author.icon_url = embed.author.icon_url
  }
  if (embed.footer?.text.trim()) {
    out.footer = { text: embed.footer.text }
    if (embed.footer.icon_url?.trim())
      out.footer.icon_url = embed.footer.icon_url
  }
  if (embed.image?.url.trim()) out.image = { url: embed.image.url }
  if (embed.thumbnail?.url.trim()) out.thumbnail = { url: embed.thumbnail.url }
  const fields = (embed.fields ?? []).filter(
    (f) => f.name.trim() && f.value.trim(),
  )
  if (fields.length) out.fields = fields
  if (embed.timestamp) out.timestamp = embed.timestamp
  return out
}

export function isEmpty(payload: WebhookMessage): boolean {
  return !payload.content && !(payload.embeds && payload.embeds.length > 0)
}
