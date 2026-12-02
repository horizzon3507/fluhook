import type { AttachmentState, MessageState } from '../types'

const DB_NAME = 'fluhook-secure-store'
const STORE_NAME = 'keys'
const KEY_ID = 'draft-key'
const EXTERNAL_DRAFT_ID = 'draft-ciphertext'
const STORAGE_KEY = 'fluhook-draft-v2'
const LEGACY_STORAGE_KEY = 'fluhook-draft-v1'
const EXTERNAL_DRAFT_MARKER = JSON.stringify({ v: 2, external: true })

interface StoredAttachment {
  id: string
  name: string
  type: string
  lastModified: number
  description: string
  data: string
}

export interface SecureDraftUi {
  sidebarWidth?: number
}

export interface SecureDraft {
  message: MessageState
  attachments: StoredAttachment[]
  ui?: SecureDraftUi
}

const encoder = new TextEncoder()
const decoder = new TextDecoder()
let saveEpoch = 0
let storageQueue: Promise<void> = Promise.resolve()

const bytesToBase64 = (bytes: Uint8Array) => {
  let binary = ''
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000))
  }
  return btoa(binary)
}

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


const enqueueStorage = (operation: () => Promise<void>) => {
  const queued = storageQueue.then(operation)
  storageQueue = queued.catch(() => {})
  return queued
}

const writeExternalDraft = async (encrypted: string) => {
  const database = await openDatabase()
  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(encrypted, EXTERNAL_DRAFT_ID)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })
}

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

const deleteExternalDraft = async () => {
  const database = await openDatabase()
  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(EXTERNAL_DRAFT_ID)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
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

const encryptJson = async (value: unknown) => {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await draftKey(),
    encoder.encode(JSON.stringify(value)),
  )
  return JSON.stringify({ v: 1, iv: bytesToBase64(iv), data: bytesToBase64(new Uint8Array(encrypted)) })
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

const serializeAttachment = async (attachment: AttachmentState): Promise<StoredAttachment> => ({
  id: attachment.id,
  name: attachment.file.name,
  type: attachment.file.type,
  lastModified: attachment.file.lastModified,
  description: attachment.description,
  data: bytesToBase64(new Uint8Array(await attachment.file.arrayBuffer())),
})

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

export async function loadSecureDraft() {
  let encrypted = localStorage.getItem(STORAGE_KEY)
  if (encrypted && isExternalDraftMarker(encrypted)) encrypted = await readExternalDraft() ?? null
  if (encrypted) {
    const draft = await decryptJson<SecureDraft>(encrypted)
    if (draft) return draft
  }

  const legacy = localStorage.getItem(LEGACY_STORAGE_KEY)
  if (!legacy) return null
  try {
    return { message: JSON.parse(legacy) as MessageState, attachments: [] } satisfies SecureDraft
  } catch {
    return null
  }
}

export async function saveSecureDraft(message: MessageState, attachments: AttachmentState[], ui?: SecureDraftUi) {
  const epoch = ++saveEpoch
  const draft: SecureDraft = {
    message,
    attachments: await Promise.all(attachments.map(serializeAttachment)),
    ui,
  }
  const encrypted = await encryptJson(draft)
  await enqueueStorage(async () => {
    if (epoch !== saveEpoch) return
    try {
      localStorage.setItem(STORAGE_KEY, encrypted)
    } catch {
      await writeExternalDraft(encrypted)
      localStorage.removeItem(STORAGE_KEY)
      localStorage.setItem(STORAGE_KEY, EXTERNAL_DRAFT_MARKER)
    }
    localStorage.removeItem(LEGACY_STORAGE_KEY)
  })
}

export function clearSecureDraft() {
  saveEpoch += 1
  localStorage.removeItem(STORAGE_KEY)
  localStorage.removeItem(LEGACY_STORAGE_KEY)
  void enqueueStorage(deleteExternalDraft).catch(() => {})
}
