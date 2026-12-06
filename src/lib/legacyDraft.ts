import type { AttachmentState, MessageState, PreviewTheme } from '../types'

const DB_NAME = 'fluhook-secure-store'
const STORE_NAME = 'keys'
const KEY_ID = 'draft-key'
const EXTERNAL_DRAFT_ID = 'draft-ciphertext'
const STORAGE_KEY = 'fluhook-draft-v2'
const LEGACY_STORAGE_KEY = 'fluhook-draft-v1'

interface StoredAttachment {
  id: string
  name: string
  type: string
  lastModified: number
  description: string
  data: string
}

interface LegacyDraftUi {
  sidebarWidth?: number
  previewTheme?: PreviewTheme
}

interface LegacyStoredWorkspace {
  id: string
  name: string
  message: MessageState
  attachments: StoredAttachment[]
}

export interface LegacySecureDraft {
  activeWorkspaceId: string
  workspaces: LegacyStoredWorkspace[]
  ui?: LegacyDraftUi
}

const decoder = new TextDecoder()

const base64ToBytes = (value: string) => {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return bytes
}

const openDatabase = () => new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open(DB_NAME, 1)
  request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME)
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})

const readStoredKey = (database: IDBDatabase) => new Promise<CryptoKey | undefined>((resolve, reject) => {
  const transaction = database.transaction(STORE_NAME, 'readonly')
  const request = transaction.objectStore(STORE_NAME).get(KEY_ID)
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})

const writeStoredKeyIfAbsent = (database: IDBDatabase, candidate: CryptoKey) => new Promise<CryptoKey>((resolve, reject) => {
  const transaction = database.transaction(STORE_NAME, 'readwrite')
  const store = transaction.objectStore(STORE_NAME)
  const request = store.get(KEY_ID)
  let selected = candidate

  request.onsuccess = () => {
    const existing = request.result as CryptoKey | undefined
    if (existing) {
      selected = existing
      return
    }
    store.put(candidate, KEY_ID)
  }
  transaction.oncomplete = () => resolve(selected)
  transaction.onerror = () => reject(transaction.error)
  transaction.onabort = () => reject(transaction.error)
})

const readExternalDraft = async () => {
  const database = await openDatabase()
  return new Promise<string | undefined>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).get(EXTERNAL_DRAFT_ID)
    request.onsuccess = () => {
      database.close()
      resolve(typeof request.result === 'string' ? request.result : undefined)
    }
    request.onerror = () => reject(request.error)
  })
}

const isExternalDraftMarker = (raw: string) => {
  try {
    const packed = JSON.parse(raw) as { v?: number; external?: boolean }
    return packed.v === 2 && packed.external === true
  } catch {
    return false
  }
}

async function draftKey() {
  const database = await openDatabase()
  const existing = await readStoredKey(database)
  if (existing) return existing
  const candidate = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
  return writeStoredKeyIfAbsent(database, candidate)
}

const decryptJson = async <T>(raw: string): Promise<T | null> => {
  try {
    const packed = JSON.parse(raw) as { v?: number; iv?: string; data?: string }
    if (packed.v !== 1 || !packed.iv || !packed.data) return null
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: base64ToBytes(packed.iv) },
      await draftKey(),
      base64ToBytes(packed.data),
    )
    return JSON.parse(decoder.decode(decrypted)) as T
  } catch {
    return null
  }
}

export function storedAttachmentToFile(attachment: StoredAttachment): AttachmentState {
  return {
    id: attachment.id,
    description: attachment.description,
    file: new File([base64ToBytes(attachment.data)], attachment.name, {
      type: attachment.type,
      lastModified: attachment.lastModified,
    }),
  }
}

const normalizeLegacyDraft = (draft: unknown): LegacySecureDraft | null => {
  const value = draft as Partial<LegacySecureDraft> & {
    message?: MessageState
    attachments?: StoredAttachment[]
  }

  if (Array.isArray(value.workspaces)) {
    const workspaces = value.workspaces.filter((workspace): workspace is LegacyStoredWorkspace => (
      typeof workspace?.id === 'string' && typeof workspace.name === 'string' && Boolean(workspace.message)
    ))
    if (!workspaces.length) return null
    const activeWorkspaceId = workspaces.some((workspace) => workspace.id === value.activeWorkspaceId)
      ? value.activeWorkspaceId as string
      : workspaces[0].id
    return { activeWorkspaceId, workspaces, ui: value.ui }
  }

  if (!value.message) return null
  const workspace: LegacyStoredWorkspace = {
    id: crypto.randomUUID(),
    name: 'Webhook 1',
    message: value.message,
    attachments: Array.isArray(value.attachments) ? value.attachments : [],
  }
  return { activeWorkspaceId: workspace.id, workspaces: [workspace], ui: value.ui }
}

export async function loadLegacySecureDraft() {
  let encrypted = localStorage.getItem(STORAGE_KEY)
  if (encrypted && isExternalDraftMarker(encrypted)) encrypted = await readExternalDraft() ?? null
  if (encrypted) {
    const draft = normalizeLegacyDraft(await decryptJson<unknown>(encrypted))
    if (draft) return draft
  }

  const legacy = localStorage.getItem(LEGACY_STORAGE_KEY)
  if (!legacy) return null
  try {
    return normalizeLegacyDraft({ message: JSON.parse(legacy) as MessageState, attachments: [] })
  } catch {
    return null
  }
}
