import { attachmentUploadName, createEmbed, createField, initialMessage } from './payload'
import type { AttachmentState, EmbedMediaKey, EmbedState, MessageState, PreviewTheme } from '../types'

const encoder = new TextEncoder()
const decoder = new TextDecoder()
const shareVersion = 1
const attachmentDataCache = new Map<string, { file: File; data: string }>()

interface SharedAttachment {
  id: string
  name: string
  type: string
  lastModified: number
  description: string
  data: string
  uploadName?: string
  embedId?: string
  mediaKey?: EmbedMediaKey
}

interface SharedState {
  v: number
  message: MessageState
  attachments: SharedAttachment[]
  previewTheme?: PreviewTheme
}

export interface DecodedShareState {
  message: MessageState
  attachments: AttachmentState[]
  previewTheme?: PreviewTheme
}

const bytesToBase64Url = (bytes: Uint8Array) => {
  let binary = ''
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000))
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

const base64UrlToBytes = (value: string) => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return bytes
}

const text = (value: unknown, fallback = '') => typeof value === 'string' ? value : fallback
const bool = (value: unknown, fallback: boolean) => typeof value === 'boolean' ? value : fallback
const id = (value: unknown) => typeof value === 'string' && value ? value : crypto.randomUUID()

const normalizeEmbed = (value: unknown): EmbedState => {
  const embed = typeof value === 'object' && value ? value as Partial<EmbedState> : {}
  const fallback = createEmbed()
  return {
    id: id(embed.id),
    title: text(embed.title),
    url: text(embed.url),
    description: text(embed.description),
    color: text(embed.color, fallback.color),
    timestamp: text(embed.timestamp),
    authorName: text(embed.authorName),
    authorUrl: text(embed.authorUrl),
    authorIconUrl: text(embed.authorIconUrl),
    imageUrl: text(embed.imageUrl),
    imageAlt: text(embed.imageAlt),
    thumbnailUrl: text(embed.thumbnailUrl),
    thumbnailAlt: text(embed.thumbnailAlt),
    footerText: text(embed.footerText),
    footerIconUrl: text(embed.footerIconUrl),
    fields: Array.isArray(embed.fields) ? embed.fields.map((fieldValue) => {
      const field = typeof fieldValue === 'object' && fieldValue ? fieldValue as Partial<ReturnType<typeof createField>> : {}
      return {
        id: id(field.id),
        name: text(field.name),
        value: text(field.value),
        inline: bool(field.inline, false),
      }
    }) : [],
  }
}

const normalizeMessage = (value: unknown): MessageState => {
  const message = typeof value === 'object' && value ? value as Partial<MessageState> : {}
  const fallback = initialMessage()
  const mentions = Array.isArray(message.mentions)
    ? message.mentions.filter((mention, index, all): mention is MessageState['mentions'][number] => (
      (mention === 'users' || mention === 'roles' || mention === 'everyone') && all.indexOf(mention) === index
    ))
    : []

  return {
    webhookUrl: text(message.webhookUrl),
    content: text(message.content),
    username: text(message.username),
    avatarUrl: text(message.avatarUrl),
    threadId: text(message.threadId),
    threadName: text(message.threadName),
    appliedTags: text(message.appliedTags),
    wait: bool(message.wait, fallback.wait),
    mentions,
    embeds: Array.isArray(message.embeds) ? message.embeds.map(normalizeEmbed) : [],
  }
}

const serializeAttachment = async (attachment: AttachmentState): Promise<SharedAttachment> => {
  let cached = attachmentDataCache.get(attachment.id)
  if (!cached || cached.file !== attachment.file) {
    cached = {
      file: attachment.file,
      data: bytesToBase64Url(new Uint8Array(await attachment.file.arrayBuffer())),
    }
    attachmentDataCache.set(attachment.id, cached)
  }

  return {
    id: attachment.id,
    name: attachment.file.name,
    type: attachment.file.type,
    lastModified: attachment.file.lastModified,
    description: attachment.description,
    data: cached.data,
    uploadName: attachmentUploadName(attachment),
    ...(attachment.embedId ? { embedId: attachment.embedId } : {}),
    ...(attachment.mediaKey ? { mediaKey: attachment.mediaKey } : {}),
  }
}

export async function encodeShareState(message: MessageState, attachments: AttachmentState[], previewTheme: PreviewTheme) {
  const currentAttachmentIds = new Set(attachments.map((attachment) => attachment.id))
  for (const cachedId of attachmentDataCache.keys()) {
    if (!currentAttachmentIds.has(cachedId)) attachmentDataCache.delete(cachedId)
  }

  const state: SharedState = {
    v: shareVersion,
    message,
    attachments: await Promise.all(attachments.map(serializeAttachment)),
    previewTheme,
  }
  return bytesToBase64Url(encoder.encode(JSON.stringify(state)))
}

export function decodeShareState(hash = window.location.hash): DecodedShareState | null {
  const route = hash.replace(/^#\/?/, '')
  if (!route.startsWith('composer/')) return null
  const encoded = route.slice('composer/'.length)
  if (!encoded) return null

  try {
    const parsed = JSON.parse(decoder.decode(base64UrlToBytes(encoded))) as Partial<SharedState>
    if (parsed.v !== shareVersion || !parsed.message) return null
    const attachments = (Array.isArray(parsed.attachments) ? parsed.attachments : [])
      .filter((attachment): attachment is SharedAttachment => (
        typeof attachment?.id === 'string'
        && typeof attachment.name === 'string'
        && typeof attachment.data === 'string'
        && typeof attachment.description === 'string'
      ))
      .map((attachment) => ({
        id: attachment.id,
        description: attachment.description,
        file: new File([base64UrlToBytes(attachment.data)], attachment.name, {
          type: typeof attachment.type === 'string' ? attachment.type : '',
          lastModified: typeof attachment.lastModified === 'number' ? attachment.lastModified : Date.now(),
        }),
        ...(typeof attachment.uploadName === 'string' ? { uploadName: attachment.uploadName } : {}),
        ...(typeof attachment.embedId === 'string' ? { embedId: attachment.embedId } : {}),
        ...(attachment.mediaKey === 'imageUrl' || attachment.mediaKey === 'thumbnailUrl' || attachment.mediaKey === 'footerIconUrl' ? { mediaKey: attachment.mediaKey } : {}),
      }))

    return {
      message: normalizeMessage(parsed.message),
      attachments,
      previewTheme: parsed.previewTheme === 'light' || parsed.previewTheme === 'dark' || parsed.previewTheme === 'dark-legacy' || parsed.previewTheme === 'midnight'
        ? parsed.previewTheme
        : undefined,
    }
  } catch {
    return null
  }
}

export const shareHash = (encoded: string) => `#/composer/${encoded}`

export function absoluteShareUrl(encoded: string) {
  const url = new URL(window.location.href)
  url.hash = shareHash(encoded)
  return url.toString()
}
