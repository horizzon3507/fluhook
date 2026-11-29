import type { MessageDraft, Workspace } from './types'
import { emptyDraft, newId } from './types'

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

const WORKSPACES_KEY = 'fluhook:workspaces'
const ACTIVE_KEY = 'fluhook:active-workspace'

function sanitizeDraft(parsed: unknown): MessageDraft {
  const p = (parsed ?? {}) as Partial<MessageDraft>
  return {
    content: typeof p.content === 'string' ? p.content : '',
    username: typeof p.username === 'string' ? p.username : '',
    avatarUrl: typeof p.avatarUrl === 'string' ? p.avatarUrl : '',
    embeds: Array.isArray(p.embeds) ? p.embeds : [],
  }
}

export function loadWorkspaces(): { workspaces: Workspace[]; activeId: string } {
  try {
    const raw = localStorage.getItem(WORKSPACES_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length) {
        const workspaces = parsed
          .filter((w) => w && typeof w === 'object')
          .map((w) => ({
            id: typeof w.id === 'string' ? w.id : newId(),
            name: typeof w.name === 'string' ? w.name : '',
            draft: sanitizeDraft(w.draft),
          }))
        if (workspaces.length) {
          const activeId = localStorage.getItem(ACTIVE_KEY) ?? workspaces[0].id
          return {
            workspaces,
            activeId: workspaces.some((w) => w.id === activeId)
              ? activeId
              : workspaces[0].id,
          }
        }
      }
    }
  } catch {
    // fall through to migration/seed
  }
  // migrate the single-draft format
  const legacy = loadDraft()
  const seed: Workspace = { id: newId(), name: '', draft: legacy }
  return { workspaces: [seed], activeId: seed.id }
}

export function saveWorkspaces(workspaces: Workspace[], activeId: string) {
  try {
    localStorage.setItem(WORKSPACES_KEY, JSON.stringify(workspaces))
    localStorage.setItem(ACTIVE_KEY, activeId)
  } catch {
    // best-effort
  }
}

export interface FluhookExport {
  app: 'fluhook'
  version: 1
  workspaces: Workspace[]
}

export function exportAllJson(workspaces: Workspace[]): string {
  const out: FluhookExport = { app: 'fluhook', version: 1, workspaces }
  return JSON.stringify(out, null, 2)
}

export function importAllJson(json: string): Workspace[] | null {
  try {
    const parsed = JSON.parse(json)
    if (parsed?.app !== 'fluhook' || !Array.isArray(parsed.workspaces)) {
      // also accept a bare single-message draft as one workspace
      const single = importDraftJson(json)
      if (single) return [{ id: newId(), name: '', draft: single }]
      return null
    }
    const workspaces = parsed.workspaces
      .filter((w: unknown) => w && typeof w === 'object')
      .map((w: { id?: unknown; name?: unknown; draft?: unknown }) => ({
        id: typeof w.id === 'string' ? w.id : newId(),
        name: typeof w.name === 'string' ? w.name : '',
        draft: sanitizeDraft(w.draft),
      }))
    return workspaces.length ? workspaces : null
  } catch {
    return null
  }
}
