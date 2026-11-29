import type { WebhookMessage } from './types'

export interface ParsedWebhookUrl {
  executeUrl: string
  slack: boolean
  github: boolean
}

// Accepts fluxer-style webhook URLs:
//   https://<instance>/api/webhooks/<id>/<token>[/slack|/github]
// Query params are preserved; trailing slash tolerated.
export function parseWebhookUrl(raw: string): ParsedWebhookUrl | null {
  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  const match = url.pathname.match(/^(.*?\/webhooks\/[^/]+\/[^/]+)(\/(slack|github))?\/?$/)
  if (!match) return null
  return {
    executeUrl: url.origin + match[1],
    slack: match[3] === 'slack',
    github: match[3] === 'github',
  }
}

export class WebhookError extends Error {
  status?: number
  constructor(message: string, status?: number) {
    super(message)
    this.status = status
  }
}

export interface SendResult {
  messageId?: string
}

export async function executeWebhook(
  webhookUrl: string,
  payload: WebhookMessage,
): Promise<SendResult> {
  const parsed = parseWebhookUrl(webhookUrl)
  if (!parsed) throw new WebhookError('Invalid webhook URL')

  const url = `${parsed.executeUrl}?wait=true`
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new WebhookError(
      'Network error — the instance may be unreachable or blocking browser requests (CORS)',
    )
  }
  if (!res.ok) {
    throw new WebhookError(await errorMessage(res), res.status)
  }
  try {
    const data = await res.json()
    return { messageId: data?.id != null ? String(data.id) : undefined }
  } catch {
    return {}
  }
}

export async function editWebhookMessage(
  webhookUrl: string,
  messageId: string,
  payload: WebhookMessage,
): Promise<void> {
  const parsed = parseWebhookUrl(webhookUrl)
  if (!parsed) throw new WebhookError('Invalid webhook URL')
  const url = `${parsed.executeUrl}/messages/${encodeURIComponent(messageId)}`
  let res: Response
  try {
    res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new WebhookError('Network error — could not reach the instance')
  }
  if (!res.ok) throw new WebhookError(await errorMessage(res), res.status)
}

async function errorMessage(res: Response): Promise<string> {
  let detail = ''
  try {
    const data = await res.json()
    detail = data?.message || data?.error || ''
    if (data?.code && !detail) detail = String(data.code)
  } catch {
    // no json body
  }
  const base = `Webhook request failed (${res.status})`
  return detail ? `${base}: ${detail}` : base
}
