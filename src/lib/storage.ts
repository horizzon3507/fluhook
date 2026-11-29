import type { MessageDraft } from './types'
import { emptyDraft } from './types'

const DRAFT_KEY = 'fluhook:draft'
const WEBHOOKS_KEY = 'fluhook:webhooks'

export interface SavedWebhook {
  name: string
  url: string
}

export function loadDraft(): MessageDraft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return emptyDraft()
    const parsed = JSON.parse(raw)
    return {
      content: parsed.content ?? '',
      username: parsed.username ?? '',
      avatarUrl: parsed.avatarUrl ?? '',
      embeds: Array.isArray(parsed.embeds) ? parsed.embeds : [],
    }
  } catch {
    return emptyDraft()
  }
}

export function saveDraft(draft: MessageDraft) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  } catch {
    // storage full or unavailable — drafts are best-effort
  }
}

export function loadWebhooks(): SavedWebhook[] {
  try {
    const raw = localStorage.getItem(WEBHOOKS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed.filter((w) => w && typeof w.url === 'string')
      : []
  } catch {
    return []
  }
}

export function saveWebhooks(webhooks: SavedWebhook[]) {
  try {
    localStorage.setItem(WEBHOOKS_KEY, JSON.stringify(webhooks))
  } catch {
    // best-effort
  }
}

export function exportDraftJson(draft: MessageDraft): string {
  return JSON.stringify(draft, null, 2)
}

export function importDraftJson(json: string): MessageDraft | null {
  try {
    const parsed = JSON.parse(json)
    if (typeof parsed !== 'object' || parsed === null) return null
    return {
      content: typeof parsed.content === 'string' ? parsed.content : '',
      username: typeof parsed.username === 'string' ? parsed.username : '',
      avatarUrl: typeof parsed.avatarUrl === 'string' ? parsed.avatarUrl : '',
      embeds: Array.isArray(parsed.embeds) ? parsed.embeds : [],
    }
  } catch {
    return null
  }
}
