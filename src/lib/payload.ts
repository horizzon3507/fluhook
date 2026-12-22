import { parseTimestamp } from './parseTimestamp'
import type {
  AttachmentState,
  BuiltPayload,
  EmbedState,
  MessageState,
  ValidationIssue,
} from '../types'

export const DEFAULT_EMBED_COLOR = '#009489'
export const DEFAULT_WEBHOOK_BASE = 'https://fluxer.com/api/v1/webhooks'

export const attachmentUploadName = (attachment: AttachmentState) => attachment.uploadName ?? attachment.file.name

export const displayAttachmentName = (name: string, max = 30) => {
  if (name.length <= max) return name
  const dot = name.lastIndexOf('.')
  const extension = dot > 0 && name.length - dot <= 12 ? name.slice(dot) : ''
  const base = Array.from(extension ? name.slice(0, dot) : name)
  const room = Math.max(8, max - extension.length - 1)
  const head = Math.ceil(room * 0.6)
  const tail = room - head
  return `${base.slice(0, head).join('')}…${tail > 0 ? base.slice(-tail).join('') : ''}${extension}`
}

const emptyEmbed: Omit<EmbedState, 'id'> = {
  title: '',
  url: '',
  description: '',
  color: DEFAULT_EMBED_COLOR,
  timestamp: '',
  authorName: '',
  authorUrl: '',
  authorIconUrl: '',
  imageUrl: '',
  imageAlt: '',
  thumbnailUrl: '',
  thumbnailAlt: '',
  footerText: '',
  footerIconUrl: '',
  fields: [],
}

export const createEmbed = (): EmbedState => ({
  ...emptyEmbed,
  id: crypto.randomUUID(),
})

export const createField = () => ({
  id: crypto.randomUUID(),
  name: '',
  value: '',
  inline: false,
})

export const emptyMessage = (): MessageState => ({
  webhookUrl: '',
  content: '',
  username: '',
  avatarUrl: '',
  threadId: '',
  threadName: '',
  appliedTags: '',
  wait: true,
  mentions: [],
  embeds: [],
})

export const initialMessage = (): MessageState => ({
  ...emptyMessage(),
  content: 'olá do **fluhook**',
  embeds: [
    {
      ...createEmbed(),
      title: 'Deploy concluído',
      description: 'A versão nova entrou no ar sem erros.',
      footerText: 'fluhook',
      fields: [
        { id: crypto.randomUUID(), name: 'Ambiente', value: 'produção', inline: true },
        { id: crypto.randomUUID(), name: 'Duração', value: '42s', inline: true },
      ],
    },
  ],
})

const trim = (value: string) => value.trim()
const present = (value: string) => trim(value).length > 0

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

const cleanUrl = (value: string) => (present(value) && isHttpUrl(trim(value)) ? trim(value) : undefined)

const hexColorToInteger = (value: string) => {
  const normalized = trim(value).replace('#', '')
  if (!/^[\da-f]{6}$/i.test(normalized)) return undefined
  return Number.parseInt(normalized, 16)
}

const pushLengthIssue = (
  issues: ValidationIssue[],
  path: string,
  label: string,
  value: string,
  max: number,
) => {
  if (value.length > max) {
    issues.push({ path, message: `${label} passa de ${max} caracteres.` })
  }
}

const pushUrlIssue = (issues: ValidationIssue[], path: string, label: string, value: string) => {
  if (!present(value)) return
  if (!isHttpUrl(trim(value))) issues.push({ path, message: `${label} precisa ser uma URL http(s).` })
  else if (trim(value).length > 2048) issues.push({ path, message: `${label} passa de 2.048 caracteres.` })
}

const isEmbedMediaUrl = (value: string) => {
  const normalized = trim(value)
  return isHttpUrl(normalized) || /^attachment:\/\/.+\.(png|jpe?g|webp|gif)$/i.test(normalized)
}

const pushEmbedMediaUrlIssue = (issues: ValidationIssue[], path: string, label: string, value: string) => {
  if (!present(value)) return
  if (!isEmbedMediaUrl(value)) {
    issues.push({ path, message: `${label} precisa ser uma URL http(s) ou attachment:// com png, jpg, jpeg, webp ou gif.` })
  } else if (trim(value).length > 2048) {
    issues.push({ path, message: `${label} passa de 2.048 caracteres.` })
  }
}

export function buildEmbed(embed: EmbedState, index: number, issues: ValidationIssue[]) {
  const path = `embeds.${index}`
  const output: Record<string, unknown> = {}
  const title = trim(embed.title)
  const description = trim(embed.description)
  const url = trim(embed.url)
  const timestamp = trim(embed.timestamp)

  pushLengthIssue(issues, `${path}.title`, 'Título do embed', title, 256)
  pushLengthIssue(issues, `${path}.description`, 'Descrição do embed', description, 4096)
  pushUrlIssue(issues, `${path}.url`, 'URL do embed', url)

  if (title) output.title = title
  if (description) output.description = description
  if (url) output.url = url
  if (timestamp) {
    const date = parseTimestamp(timestamp)
    if (!date) {
      issues.push({ path: `${path}.timestamp`, message: 'Data do embed inválida.' })
    } else {
      output.timestamp = date.toISOString()
    }
  }

  const color = hexColorToInteger(embed.color)
  if (color !== undefined) output.color = color
  else if (present(embed.color)) issues.push({ path: `${path}.color`, message: 'Cor inválida.' })

  if (present(embed.authorName)) {
    pushLengthIssue(issues, `${path}.author.name`, 'Nome do autor', embed.authorName, 256)
    pushUrlIssue(issues, `${path}.author.url`, 'URL do autor', embed.authorUrl)
    pushUrlIssue(issues, `${path}.author.icon_url`, 'Ícone do autor', embed.authorIconUrl)
    output.author = {
      name: trim(embed.authorName),
      ...(cleanUrl(embed.authorUrl) ? { url: cleanUrl(embed.authorUrl) } : {}),
      ...(cleanUrl(embed.authorIconUrl) ? { icon_url: cleanUrl(embed.authorIconUrl) } : {}),
    }
  }

  if (present(embed.imageUrl)) {
    pushEmbedMediaUrlIssue(issues, `${path}.image.url`, 'Imagem', embed.imageUrl)
    if (isEmbedMediaUrl(embed.imageUrl)) {
      output.image = {
        url: trim(embed.imageUrl),
        ...(present(embed.imageAlt) ? { description: trim(embed.imageAlt) } : {}),
      }
    }
  }

  if (present(embed.thumbnailUrl)) {
    pushEmbedMediaUrlIssue(issues, `${path}.thumbnail.url`, 'Miniatura', embed.thumbnailUrl)
    if (isEmbedMediaUrl(embed.thumbnailUrl)) {
      output.thumbnail = {
        url: trim(embed.thumbnailUrl),
        ...(present(embed.thumbnailAlt) ? { description: trim(embed.thumbnailAlt) } : {}),
      }
    }
  }

  if (present(embed.footerIconUrl) && !present(embed.footerText)) {
    issues.push({ path: `${path}.footer.text`, message: 'Escreva o texto do rodapé para usar o ícone.' })
  }
  if (present(embed.footerText)) {
    pushLengthIssue(issues, `${path}.footer.text`, 'Rodapé', embed.footerText, 2048)
    pushEmbedMediaUrlIssue(issues, `${path}.footer.icon_url`, 'Ícone do rodapé', embed.footerIconUrl)
    output.footer = {
      text: trim(embed.footerText),
      ...(isEmbedMediaUrl(embed.footerIconUrl) ? { icon_url: trim(embed.footerIconUrl) } : {}),
    }
  }

  const fields = embed.fields
    .filter((field) => present(field.name) || present(field.value))
    .slice(0, 25)
    .map((field, fieldIndex) => {
      pushLengthIssue(issues, `${path}.fields.${fieldIndex}.name`, 'Nome do campo', field.name, 256)
      pushLengthIssue(issues, `${path}.fields.${fieldIndex}.value`, 'Valor do campo', field.value, 1024)
      return {
        name: trim(field.name) || 'Campo',
        value: trim(field.value) || '—',
        inline: field.inline,
      }
    })

  if (embed.fields.length > 25) {
    issues.push({ path: `${path}.fields`, message: 'Um embed aceita no máximo 25 campos.' })
  }
  if (fields.length) output.fields = fields

  return output
}

const visibleEmbedKeys = new Set(['title', 'description', 'author', 'image', 'thumbnail', 'footer', 'fields'])

const hasVisibleEmbedContent = (embed: Record<string, unknown>) =>
  Object.keys(embed).some((key) => visibleEmbedKeys.has(key))

export function buildPayload(message: MessageState, attachments: AttachmentState[] = []): BuiltPayload {
  const issues: ValidationIssue[] = []
  const payload: Record<string, unknown> = {}
  const content = message.content.trim()
  const username = message.username.trim()
  const avatarUrl = message.avatarUrl.trim()
  const threadName = message.threadName.trim()
  const threadId = message.threadId.trim()

  if (content.length > 4000) {
    issues.push({ path: 'content', message: 'Conteúdo passa de 4.000 caracteres.' })
  }
  if (username.length > 80) {
    issues.push({ path: 'username', message: 'Nome do webhook passa de 80 caracteres.' })
  }
  pushUrlIssue(issues, 'avatar_url', 'Avatar', avatarUrl)
  if (threadName.length > 100) {
    issues.push({ path: 'thread_name', message: 'Nome da thread passa de 100 caracteres.' })
  }
  if (threadName && threadId) {
    issues.push({ path: 'thread_id', message: 'Use thread ou nome de fórum, não os dois.' })
  }
  if (threadId && !/^\d+$/.test(threadId)) {
    issues.push({ path: 'thread_id', message: 'ID da thread precisa ser numérico.' })
  }

  const appliedTags = message.appliedTags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
  if (appliedTags.length > 5) {
    issues.push({ path: 'applied_tags', message: 'Um post de fórum aceita no máximo 5 tags.' })
  }
  if (appliedTags.some((tag) => !/^\d+$/.test(tag))) {
    issues.push({ path: 'applied_tags', message: 'IDs de tags precisam ser numéricos.' })
  }
  if (appliedTags.length && !threadName) {
    issues.push({ path: 'applied_tags', message: 'Tags de fórum exigem um nome de post.' })
  }

  if (content) payload.content = content
  if (username) payload.username = username
  if (avatarUrl) payload.avatar_url = avatarUrl
  if (threadName) payload.thread_name = threadName
  if (appliedTags.length) payload.applied_tags = appliedTags
  if (message.mentions.length) payload.allowed_mentions = { parse: message.mentions }

  if (message.embeds.length > 10) {
    issues.push({ path: 'embeds', message: 'Uma mensagem aceita no máximo 10 embeds.' })
  }
  const embeds = message.embeds
    .slice(0, 10)
    .map((embed, index) => buildEmbed(embed, index, issues))
    .filter(hasVisibleEmbedContent)
  if (embeds.length) payload.embeds = embeds

  if (attachments.length > 10) {
    issues.push({ path: 'attachments', message: 'Uma mensagem aceita no máximo 10 anexos por padrão.' })
  }

  const referencedAttachmentNames = new Set(
    message.embeds
      .flatMap((embed) => [embed.imageUrl, embed.thumbnailUrl, embed.footerIconUrl])
      .map((value) => trim(value))
      .filter((value) => value.startsWith('attachment://'))
      .map((value) => value.slice('attachment://'.length))
  )
  const hasDuplicateReferencedAttachmentNames = attachments.some((attachment, index, all) =>
    referencedAttachmentNames.has(attachmentUploadName(attachment))
    && all.findIndex((item) => attachmentUploadName(item) === attachmentUploadName(attachment)) !== index
  )
  if (hasDuplicateReferencedAttachmentNames) {
    issues.push({ path: 'attachments', message: 'Anexos referenciados por embeds precisam ter nomes únicos.' })
  }

  if (attachments.length) {
    payload.attachments = attachments.map((attachment, index) => ({
      id: index,
      filename: attachmentUploadName(attachment),
      content_type: attachment.file.type || 'application/octet-stream',
      ...(attachment.description.trim() ? { description: attachment.description.trim() } : {}),
    }))
  }

  if (!content && embeds.length === 0 && attachments.length === 0) {
    issues.push({ path: 'content', message: 'Escreva conteúdo, preencha um embed ou anexe um arquivo.' })
  }

  return {
    payload,
    issues,
    json: JSON.stringify(payload, null, 2),
  }
}

export function normalizeWebhookUrl(input: string) {
  const value = input.trim()
  if (!value) return ''
  if (isHttpUrl(value)) return value
  const compact = value.replace(/^\/+/, '')
  if (/^\d{6,25}\/[\w-]{20,}$/.test(compact)) {
    return `${DEFAULT_WEBHOOK_BASE}/${compact}`
  }
  return value
}

export function webhookTargetIssue(input: string) {
  const value = input.trim()
  if (!value) return 'Cole a URL do webhook.'
  if (!isHttpUrl(value)) return 'A URL do webhook precisa começar com http:// ou https://.'
  if (!/\/webhooks\/\d+[^/]*\/[^/]+/.test(new URL(value).pathname)) {
    return 'A URL precisa apontar para /webhooks/{id}/{token}.'
  }
  return ''
}

export function withQuery(url: string, message: MessageState) {
  const target = new URL(url)
  target.searchParams.delete('wait')
  target.searchParams.delete('thread_id')
  if (message.wait) target.searchParams.set('wait', 'true')
  if (message.threadId.trim()) target.searchParams.set('thread_id', message.threadId.trim())
  return target.toString()
}

export function createSendBody(payload: Record<string, unknown>, attachments: AttachmentState[]) {
  if (!attachments.length) {
    return {
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'application/json' },
    }
  }

  const form = new FormData()
  form.set('payload_json', JSON.stringify(payload))
  attachments.forEach((attachment, index) => {
    form.set(`files[${index}]`, attachment.file, attachmentUploadName(attachment))
  })
  return { body: form, headers: undefined }
}
