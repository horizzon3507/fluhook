import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { avatarFromFile } from '../lib/avatar'
import { IconUpload } from '../DuoIcons'
import { attachmentUploadName, createEmbed } from '../lib/payload'
import type { AttachmentState, EmbedMediaKey, EmbedState, MessageState } from '../types'
import { FieldShell, TextInput } from './Field'

const mediaKeys: Array<EmbedMediaKey> = ['imageUrl', 'thumbnailUrl', 'footerIconUrl']
const embedMediaAccept = '.png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif'
const supportedEmbedMedia = (file: File) => /\.(png|jpe?g|webp|gif)$/i.test(file.name)

const availableFileName = (name: string, taken: Set<string>) => {
  if (!taken.has(name)) return name
  const extensionIndex = name.lastIndexOf('.')
  const base = extensionIndex > 0 ? name.slice(0, extensionIndex) : name
  const extension = extensionIndex > 0 ? name.slice(extensionIndex) : ''
  let suffix = 2
  while (taken.has(`${base}-${suffix}${extension}`)) suffix += 1
  return `${base}-${suffix}${extension}`
}

const uniqueUploads = (files: File[], attachments: AttachmentState[]) => {
  const taken = new Set(attachments.map(attachmentUploadName))
  return files.map((file) => {
    const uploadName = availableFileName(file.name, taken)
    taken.add(uploadName)
    return { file, uploadName }
  })
}

const keepReferencedMedia = (attachments: AttachmentState[], embeds: EmbedState[]) => {
  if (!attachments.some(item => item.mediaKey)) return attachments
  const references = new Set<string>()
  embeds.forEach((embed) => {
    mediaKeys.forEach((key) => {
      const value = embed[key].trim()
      if (value.startsWith('attachment://')) references.add(value)
    })
  })
  const kept = attachments.filter(item => !item.mediaKey || references.has(`attachment://${attachmentUploadName(item)}`))
  return kept.length === attachments.length ? attachments : kept
}

export function useMessageEditor(
  message: MessageState,
  attachments: AttachmentState[],
  setMessage: Dispatch<SetStateAction<MessageState>>,
  setAttachments: Dispatch<SetStateAction<AttachmentState[]>>,
  onError: (detail: string) => void,
) {
  const avatarInput = useRef<HTMLInputElement>(null)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [avatarError, setAvatarError] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const mediaTarget = useRef<{ embedId: string; key: EmbedMediaKey } | null>(null)

  useEffect(() => {
    const input = fileInput.current
    if (!input) return
    const clearMediaTarget = () => {
      mediaTarget.current = null
      input.accept = ''
      input.multiple = true
    }
    input.addEventListener('cancel', clearMediaTarget)
    return () => input.removeEventListener('cancel', clearMediaTarget)
  }, [])

  const attachmentSources = useMemo(() => {
    const sourceCounts = new Map<string, number>()
    attachments.forEach((attachment) => {
      sourceCounts.set(attachment.file.name, (sourceCounts.get(attachment.file.name) ?? 0) + 1)
    })
    return Object.fromEntries(attachments.map((attachment) => {
      const uploadName = attachmentUploadName(attachment)
      const source = (sourceCounts.get(attachment.file.name) ?? 0) > 1 ? uploadName : attachment.file.name
      return [uploadName, source]
    }))
  }, [attachments])
  const update = (patch: Partial<MessageState>) => {
    setMessage((current) => ({ ...current, ...patch }))
  }

  const chooseAvatar = async (file: File) => {
    setAvatarBusy(true)
    setAvatarError(false)
    try {
      update({ avatarUrl: await avatarFromFile(file) })
    } catch {
      setAvatarError(true)
    } finally {
      setAvatarBusy(false)
    }
  }

  const insertEmbed = (index: number) => {
    if (message.embeds.length >= 10) return
    const embed = createEmbed()
    const embeds = [...message.embeds]
    embeds.splice(index, 0, embed)
    update({ embeds })
  }

  const updateEmbeds = (embeds: EmbedState[]) => {
    setAttachments(current => keepReferencedMedia(current, embeds))
    update({ embeds })
  }

  const updateEmbed = (embedId: string, embed: EmbedState) => {
    updateEmbeds(message.embeds.map(item => item.id === embedId ? embed : item))
  }

  const removeEmbed = (embedId: string) => {
    updateEmbeds(message.embeds.filter(item => item.id !== embedId))
  }

  const patchAttachment = (id: string, patch: Partial<AttachmentState>) => {
    setAttachments((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item))
  }

  const removeAttachment = (id: string) => {
    const attachment = attachments.find((item) => item.id === id)
    setAttachments((current) => current.filter((item) => item.id !== id))
    if (!attachment) return
    const reference = `attachment://${attachmentUploadName(attachment)}`
    setMessage((current) => ({
      ...current,
      embeds: current.embeds.map((embed) => ({
        ...embed,
        imageUrl: embed.imageUrl.trim() === reference ? '' : embed.imageUrl,
        footerIconUrl: embed.footerIconUrl.trim() === reference ? '' : embed.footerIconUrl,
        thumbnailUrl: embed.thumbnailUrl.trim() === reference ? '' : embed.thumbnailUrl,
      })),
    }))
  }

  const openFilePicker = () => {
    if (!fileInput.current) return
    mediaTarget.current = null
    fileInput.current.accept = ''
    fileInput.current.multiple = true
    fileInput.current.value = ''
    fileInput.current.click()
  }

  const openEmbedMediaPicker = (embedId: string, key: EmbedMediaKey) => {
    if (!fileInput.current) return
    mediaTarget.current = { embedId, key }
    fileInput.current.accept = embedMediaAccept
    fileInput.current.multiple = false
    fileInput.current.value = ''
    fileInput.current.click()
  }

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return
    const target = mediaTarget.current
    mediaTarget.current = null
    if (fileInput.current) {
      fileInput.current.accept = ''
      fileInput.current.multiple = true
    }

    const selectedUploads = uniqueUploads(Array.from(files), attachments)

    if (target) {
      const mediaUpload = selectedUploads[0]
      const file = mediaUpload.file
      if (!supportedEmbedMedia(file)) {
        onError('Imagem do embed precisa ser PNG, JPG, JPEG, WebP ou GIF.')
        if (fileInput.current) fileInput.current.value = ''
        return
      }
      const extraUploads = selectedUploads.slice(1)
      const embeds = message.embeds.map((embed) => {
        if (embed.id !== target.embedId) return embed
        return { ...embed, [target.key]: `attachment://${mediaUpload.uploadName}` }
      })
      setAttachments((current) => [
        ...keepReferencedMedia(current, embeds),
        { id: crypto.randomUUID(), file, uploadName: mediaUpload.uploadName, description: '', embedId: target.embedId, mediaKey: target.key },
        ...extraUploads.map((upload) => ({ id: crypto.randomUUID(), file: upload.file, uploadName: upload.uploadName, description: '' })),
      ])
      setMessage((current) => ({ ...current, embeds }))
    } else {
      setAttachments((current) => [
        ...current,
        ...selectedUploads.map((upload) => ({ id: crypto.randomUUID(), file: upload.file, uploadName: upload.uploadName, description: '' })),
      ])
    }
    if (fileInput.current) fileInput.current.value = ''
  }

  const filePicker = (
    <input
      ref={fileInput}
      type="file"
      multiple
      hidden
      onChange={(event) => addFiles(event.target.files)}
    />
  )
  const identityFields = (
    <div className="embed-grid">
      <FieldShell label="Nome por mensagem" count={message.username.length} max={80}>
        <TextInput value={message.username} onChange={(event) => update({ username: event.target.value })} placeholder="Nome exibido" />
      </FieldShell>
      <div className="field-shell">
        <label className="field-heading" htmlFor="avatar-url">Avatar por mensagem</label>
        <div className="avatar-controls">
          <input ref={avatarInput} type="file" hidden accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={event => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) void chooseAvatar(file)
            }} />
          <TextInput id="avatar-url" value={message.avatarUrl} disabled={avatarBusy}
            onChange={event => {
              setAvatarError(false)
              update({ avatarUrl: event.target.value })
            }} placeholder="https://…" inputMode="url" />
          <button type="button" className="small-button" aria-label="Enviar avatar" title="Enviar avatar"
            disabled={avatarBusy} onClick={() => avatarInput.current?.click()}>
            <IconUpload size={18} />
          </button>
        </div>
        {avatarError && <span role="alert">Não foi possível abrir a imagem. Tente outro arquivo.</span>}
      </div>
    </div>
  )

  return {
    filePicker, identityFields, avatarBusy, openFilePicker, attachmentSources, update,
    canvasProps: {
      attachments,
      onMessagePatch: update,
      onEmbedsChange: updateEmbeds,
      onEmbedChange: updateEmbed,
      onEmbedRemove: removeEmbed,
      onInsertEmbed: insertEmbed,
      onPickFiles: openFilePicker,
      onPickEmbedMedia: openEmbedMediaPicker,
      onAttachmentPatch: patchAttachment,
      onAttachmentRemove: removeAttachment,
    },
  }
}
