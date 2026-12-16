export type CodeFormat = 'json' | 'yuzuha' | 'fluxerjs' | 'fluxerpy'

interface GenerateCodeOptions {
  format: CodeFormat
  json: string
  webhookUrl: string
  wait: boolean
  hasAttachments: boolean
  attachmentSources?: Record<string, string>
}

type Payload = Record<string, any>

const parsePayload = (json: string): Payload => {
  try {
    return JSON.parse(json) as Payload
  } catch {
    return {}
  }
}

const webhookParts = (url: string) => {
  try {
    const match = new URL(url).pathname.match(/\/webhooks\/(\d+)\/([^/]+)/)
    const parsed = new URL(url)
    const webhookIndex = parsed.pathname.indexOf('/webhooks/')
    const basePath = webhookIndex >= 0 ? parsed.pathname.slice(0, webhookIndex) : '/api/v1'
    return {
      id: match?.[1] ?? 'ID_DO_WEBHOOK',
      token: match?.[2] ?? 'TOKEN_DO_WEBHOOK',
      apiBase: `${parsed.origin}${basePath || '/api/v1'}`,
    }
  } catch {
    return { id: 'ID_DO_WEBHOOK', token: 'TOKEN_DO_WEBHOOK', apiBase: 'https://fluxer.com/api/v1' }
  }
}

const jsValue = (value: unknown) => JSON.stringify(value, null, 2)

const pyValue = (value: unknown, level = 0): string => {
  const indent = '    '.repeat(level)
  const childIndent = '    '.repeat(level + 1)
  if (value === null || value === undefined) return 'None'
  if (typeof value === 'boolean') return value ? 'True' : 'False'
  if (typeof value === 'number') return String(value)
  if (typeof value === 'string') return JSON.stringify(value)
  if (Array.isArray(value)) {
    if (!value.length) return '[]'
    return `[\n${value.map((item) => `${childIndent}${pyValue(item, level + 1)}`).join(',\n')},\n${indent}]`
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    if (!entries.length) return '{}'
    return `{\n${entries.map(([key, item]) => `${childIndent}${JSON.stringify(key)}: ${pyValue(item, level + 1)}`).join(',\n')},\n${indent}}`
  }
  return 'None'
}

const jsMessageFields = (payload: Payload, includeEmbeds: boolean, includeFiles: boolean) => {
  const fields: Record<string, unknown> = {}
  if (payload.content) fields.content = payload.content
  if (includeEmbeds) fields.embeds = 'embeds'
  if (includeFiles) {
    fields.files = 'files'
    fields.attachments = payload.attachments?.map((attachment: Payload) => ({
      id: attachment.id,
      filename: attachment.filename,
      ...(attachment.description ? { description: attachment.description } : {}),
    }))
  }
  if (payload.allowed_mentions) fields.allowedMentions = payload.allowed_mentions
  if (payload.username) fields.username = payload.username
  if (payload.avatar_url) fields.avatarUrl = payload.avatar_url

  return Object.entries(fields).map(([key, value]) => {
    if (value === 'embeds') return '  embeds,'
    if (value === 'files') return '  files,'
    return `  ${key}: ${jsValue(value).replace(/\n/g, '\n  ')},`
  }).join('\n')
}

const unsupportedNotes = (payload: Payload, sdk: 'js' | 'py') => {
  const notes: string[] = []
  const comment = sdk === 'js' ? '//' : '#'
  if (payload.thread_name || payload.applied_tags) {
    notes.push(`${comment} Observação: thread_name/applied_tags ainda não entram na API pública de envio dessa biblioteca.`)
  }
  if (sdk === 'py' && payload.allowed_mentions) {
    notes.push('# Observação: fluxer.py 0.4.x não expõe allowed_mentions em execute_webhook.')
  }
  return notes.length ? `${notes.join('\n')}\n` : ''
}

function generateJsLike(payload: Payload, webhookUrl: string, wait: boolean, sdkImport: string, attachmentSources: Record<string, string>) {
  const { id, token } = webhookParts(webhookUrl)
  const hasEmbeds = Array.isArray(payload.embeds) && payload.embeds.length > 0
  const attachments = Array.isArray(payload.attachments) ? payload.attachments : []
  const hasFiles = attachments.length > 0
  const fsImport = hasFiles ? "import { readFileSync } from 'node:fs'\n" : ''
  const coreImports = hasEmbeds ? 'Client, EmbedBuilder, Webhook' : 'Client, Webhook'
  const embedSetup = hasEmbeds
    ? `const embedData = ${jsValue(payload.embeds)}\nconst embeds = embedData.map((embed) => EmbedBuilder.from(embed))\n\n`
    : ''
  const fileSetup = hasFiles
    ? `const files = [\n${attachments.map((attachment: Payload) => {
      const source = attachmentSources[attachment.filename] ?? attachment.filename
      return `  {\n    name: ${JSON.stringify(attachment.filename)},\n    data: readFileSync(${JSON.stringify(source)}),\n    filename: ${JSON.stringify(attachment.filename)},\n  }`
    }).join(',\n')},\n]\n\n`
    : ''
  return `${unsupportedNotes(payload, 'js')}${fsImport}import { ${coreImports} } from '${sdkImport}'

const client = new Client()
const webhook = Webhook.fromToken(client, '${id}', '${token}')

${embedSetup}${fileSetup}const message = {
${jsMessageFields(payload, hasEmbeds, hasFiles)}
}

await webhook.send(message, ${wait ? 'true' : 'false'})
`
}

function generatePython(payload: Payload, webhookUrl: string, wait: boolean, attachmentSources: Record<string, string>) {
  const { id, token, apiBase } = webhookParts(webhookUrl)
  const attachments = Array.isArray(payload.attachments) ? payload.attachments : []
  const args: string[] = []
  if (payload.content) args.push(`            content=${pyValue(payload.content, 3)},`)
  if (payload.embeds?.length) args.push(`            embeds=${pyValue(payload.embeds, 3)},`)
  if (payload.username) args.push(`            username=${pyValue(payload.username, 3)},`)
  if (payload.avatar_url) args.push(`            avatar_url=${pyValue(payload.avatar_url, 3)},`)
  if (attachments.length) args.push('            files=files,')
  args.push(`            wait=${wait ? 'True' : 'False'},`)
  const fileSetup = attachments.length
    ? `files = []\nfor item in ${pyValue(attachments.map((attachment: Payload) => ({
      filename: attachment.filename,
      source: attachmentSources[attachment.filename] ?? attachment.filename,
    })), 0)}:\n    with open(item['source'], 'rb') as file:\n        files.append({'filename': item['filename'], 'data': file.read()})\n\n`
    : ''

  return `${unsupportedNotes(payload, 'py')}import asyncio

import aiohttp
from fluxer.http import HTTPClient


class WebhookHTTPClient(HTTPClient):
    # fluxer.py não tem cliente público sem Authorization.
    # Webhooks por URL não usam esse header.
    async def _ensure_session(self) -> aiohttp.ClientSession:
        if self._session is None or self._session.closed:
            self._session = aiohttp.ClientSession()
        return self._session


${fileSetup}async def main() -> None:
    async with WebhookHTTPClient('', is_bot=False, api_url=${JSON.stringify(apiBase)}) as http:
        await http.execute_webhook(
            '${id}',
            '${token}',
${args.join('\n')}
        )


asyncio.run(main())
`
}

export function generateCode({ format, json, webhookUrl, wait, attachmentSources = {} }: GenerateCodeOptions) {
  if (format === 'json') return json
  const payload = parsePayload(json)
  if (format === 'yuzuha') return generateJsLike(payload, webhookUrl, wait, 'yuzuha/sdk', attachmentSources)
  if (format === 'fluxerjs') return generateJsLike(payload, webhookUrl, wait, '@fluxerjs/core', attachmentSources)
  return generatePython(payload, webhookUrl, wait, attachmentSources)
}

export const codeFormats: Array<{ id: Exclude<CodeFormat, 'json'>; label: string; language: string }> = [
  { id: 'yuzuha', label: 'yuzuha', language: 'TypeScript' },
  { id: 'fluxerjs', label: 'fluxer.js', language: 'JavaScript' },
  { id: 'fluxerpy', label: 'fluxer.py', language: 'Python' },
]
