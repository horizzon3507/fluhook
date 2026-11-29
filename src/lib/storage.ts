import type { EmbedDraft, MessageDraft, Workspace } from './types'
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
    // a full fluhook export is not a single message
    if (parsed.app === 'fluhook') return null
    // require at least one draft-shaped key, so unrelated JSON is rejected
    // instead of wiping the active draft with an empty one
    const shaped =
      typeof parsed.content === 'string' ||
      typeof parsed.username === 'string' ||
      typeof parsed.avatarUrl === 'string' ||
      Array.isArray(parsed.embeds)
    if (!shaped) return null
    return sanitizeDraft(parsed)
  } catch {
    return null
  }
}

const WORKSPACES_KEY = 'fluhook:workspaces'
const ACTIVE_KEY = 'fluhook:active-workspace'

function str(v: unknown): string | undefined {
  return typeof v === 'string' ? v : undefined
}

function sanitizeEmbed(raw: unknown): EmbedDraft {
  const e = (raw ?? {}) as Record<string, unknown>
  const author =
    e.author && typeof e.author === 'object'
      ? {
          name: str((e.author as Record<string, unknown>).name) ?? '',
          url: str((e.author as Record<string, unknown>).url),
          icon_url: str((e.author as Record<string, unknown>).icon_url),
        }
      : undefined
  const footer =
    e.footer && typeof e.footer === 'object'
      ? {
          text: str((e.footer as Record<string, unknown>).text) ?? '',
          icon_url: str((e.footer as Record<string, unknown>).icon_url),
        }
      : undefined
  const fields = Array.isArray(e.fields)
    ? e.fields
        .filter((f) => f && typeof f === 'object')
        .map((f) => ({
          name: str((f as Record<string, unknown>).name) ?? '',
          value: str((f as Record<string, unknown>).value) ?? '',
          inline: (f as Record<string, unknown>).inline === true || undefined,
        }))
    : undefined
  return {
    id: str(e.id) ?? newId(),
    title: str(e.title),
    url: str(e.url),
    description: str(e.description),
    color: typeof e.color === 'number' ? e.color : undefined,
    author,
    footer,
    image:
      e.image && typeof e.image === 'object' && str((e.image as Record<string, unknown>).url)
        ? { url: str((e.image as Record<string, unknown>).url)! }
        : undefined,
    thumbnail:
      e.thumbnail && typeof e.thumbnail === 'object' && str((e.thumbnail as Record<string, unknown>).url)
        ? { url: str((e.thumbnail as Record<string, unknown>).url)! }
        : undefined,
    fields,
    timestamp: str(e.timestamp),
  }
}

function sanitizeDraft(parsed: unknown): MessageDraft {
  const p = (parsed ?? {}) as Partial<MessageDraft>
  return {
    content: typeof p.content === 'string' ? p.content : '',
    username: typeof p.username === 'string' ? p.username : '',
    avatarUrl: typeof p.avatarUrl === 'string' ? p.avatarUrl : '',
    embeds: Array.isArray(p.embeds)
      ? p.embeds.filter((e) => e && typeof e === 'object').map(sanitizeEmbed)
      : [],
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
    if (typeof parsed.version === 'number' && parsed.version > 1) return null
    const workspaces = parsed.workspaces
      .filter((w: unknown) => w && typeof w === 'object')
      .map((w: { name?: unknown; draft?: unknown }) => ({
        // fresh ids: re-importing a backup next to its originals must not
        // duplicate ids, or edits and deletes would hit both copies
        id: newId(),
        name: typeof w.name === 'string' ? w.name : '',
        draft: sanitizeDraft(w.draft),
      }))
    return workspaces.length ? workspaces : null
  } catch {
    return null
  }
}
