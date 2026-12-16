import { useEffect, useMemo } from 'react'
import { closestCenter, DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { IconHash, IconPaperclip, IconPlus, IconTrash } from '@tabler/icons-react'
import { attachmentUploadName } from '../lib/payload'
import type { AttachmentState, EmbedState, MessageState, PreviewTheme, ValidationIssue } from '../types'
import { Dropdown } from './Dropdown'
import { EditableEmbed } from './EditableEmbed'
import { MarkdownEditable } from './MarkdownEditable'

interface MessageCanvasProps {
  message: MessageState
  attachments: AttachmentState[]
  issues: ValidationIssue[]
  theme: PreviewTheme
  onThemeChange: (theme: PreviewTheme) => void
  onMessagePatch: (patch: Partial<MessageState>) => void
  onEmbedsChange: (embeds: EmbedState[]) => void
  onEmbedChange: (embedId: string, embed: EmbedState) => void
  onEmbedRemove: (embedId: string) => void
  onInsertEmbed: (index: number) => void
  onPickFiles: () => void
  onPickEmbedMedia: (embedId: string, key: 'imageUrl' | 'thumbnailUrl') => void
  onAttachmentPatch: (id: string, patch: Partial<AttachmentState>) => void
  onAttachmentRemove: (id: string) => void
}

const themeOptions: Array<{ value: PreviewTheme; label: string }> = [
  { value: 'light', label: 'light' },
  { value: 'dark', label: 'dark' },
  { value: 'dark-legacy', label: 'dark legacy' },
  { value: 'midnight', label: 'midnight' },
]

function CanvasIssues({ issues }: { issues: ValidationIssue[] }) {
  if (!issues.length) return null
  return (
    <div className="canvas-issues" role="alert">
      {issues.slice(0, 2).map((issue) => <span key={`${issue.path}-${issue.message}`}>{issue.message}</span>)}
    </div>
  )
}

function InsertBlockRow({
  index,
  disabled,
  onInsertEmbed,
  onPickFiles,
}: {
  index: number
  disabled: boolean
  onInsertEmbed: (index: number) => void
  onPickFiles: () => void
}) {
  return (
    <div className="canvas-insert-row">
      <button type="button" onClick={() => onInsertEmbed(index)} disabled={disabled}>
        <IconPlus size={13} /> embed
      </button>
      <button type="button" onClick={onPickFiles}>
        <IconPaperclip size={13} /> anexo
      </button>
    </div>
  )
}

export function MessageCanvas({
  message,
  attachments,
  issues,
  theme,
  onThemeChange,
  onMessagePatch,
  onEmbedsChange,
  onEmbedChange,
  onEmbedRemove,
  onInsertEmbed,
  onPickFiles,
  onPickEmbedMedia,
  onAttachmentPatch,
  onAttachmentRemove,
}: MessageCanvasProps) {
  const embedSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))
  const attachmentPreviewUrls = useMemo(
    () => new Map<string, string>(attachments.map((attachment) => [`attachment://${attachmentUploadName(attachment)}`, URL.createObjectURL(attachment.file)])),
    [attachments]
  )
  useEffect(() => () => {
    attachmentPreviewUrls.forEach((url) => URL.revokeObjectURL(url))
  }, [attachmentPreviewUrls])
  const resolveMediaUrl = (source: string) => attachmentPreviewUrls.get(source) ?? source
  const name = message.username.trim() || 'webhook'
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date())
  const embedLimitReached = message.embeds.length >= 10

  const reorderEmbeds = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const fromIndex = message.embeds.findIndex((embed) => embed.id === active.id)
    const targetIndex = message.embeds.findIndex((embed) => embed.id === over.id)
    if (fromIndex < 0 || targetIndex < 0) return
    onEmbedsChange(arrayMove(message.embeds, fromIndex, targetIndex))
  }

  const moveEmbed = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= message.embeds.length) return
    onEmbedsChange(arrayMove(message.embeds, index, target))
  }

  const contentIssues = issues.filter((issue) => issue.path === 'content')
  const attachmentIssues = issues.filter((issue) => issue.path.startsWith('attachments'))
  const embedCountIssue = issues.filter((issue) => issue.path === 'embeds')

  return (
    <section className={`canvas-panel preview-theme-${theme}`} aria-label="Canvas editável da mensagem">
      <div className="preview-topbar canvas-topbar">
        <IconHash size={17} />
        <span>geral</span>
        <small>canvas editável</small>
        <Dropdown value={theme} options={themeOptions} onChange={onThemeChange} ariaLabel="Tema do canvas" />
      </div>

      <div className="chat-canvas editable-chat-canvas">
        <div className="message-row">
          <div className="avatar-preview">
            {message.avatarUrl.trim() ? <img src={message.avatarUrl} alt="" /> : <span>{name.slice(0, 1).toUpperCase()}</span>}
          </div>
          <div className="message-body canvas-message-body">
            <div className="message-meta">
              <strong>{name}</strong>
              <span className="bot-badge">BOT</span>
              <time>hoje às {time}</time>
            </div>

            <MarkdownEditable
              className="message-content-editor"
              value={message.content}
              onChange={(content) => onMessagePatch({ content })}
              placeholder="Escreva a mensagem com markdown do Fluxer…"
              ariaLabel="Texto da mensagem"
              rows={message.content.length > 180 ? 7 : 4}
            />
            <CanvasIssues issues={contentIssues} />

            {attachments.length ? (
              <div className="canvas-attachment-list">
                {attachments.map((attachment, index) => (
                  <div className="canvas-attachment" key={attachment.id}>
                    <div className="attachment-file-chip">
                      <IconPaperclip size={14} />
                      <span>{attachmentUploadName(attachment)}</span>
                      <small>{Math.max(1, Math.ceil(attachment.file.size / 1024))} KB</small>
                    </div>
                    <input
                      value={attachment.description}
                      onChange={(event) => onAttachmentPatch(attachment.id, { description: event.target.value })}
                      placeholder="texto alternativo"
                      aria-label={`Texto alternativo do anexo ${index + 1}`}
                    />
                    <button type="button" className="canvas-icon-button danger" onClick={() => onAttachmentRemove(attachment.id)} aria-label={`Remover ${attachmentUploadName(attachment)}`}>
                      <IconTrash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            <CanvasIssues issues={attachmentIssues} />

            <DndContext
              sensors={embedSensors}
              collisionDetection={closestCenter}
              modifiers={[restrictToVerticalAxis]}
              onDragEnd={reorderEmbeds}
              accessibility={{
                screenReaderInstructions: {
                  draggable: 'Para reordenar com o teclado, use as setas para cima ou para baixo. Com o mouse, arraste o item.',
                },
              }}
            >
              <SortableContext items={message.embeds.map((embed) => embed.id)} strategy={verticalListSortingStrategy}>
                {message.embeds.map((embed, index) => (
                  <div className="canvas-embed-flow" key={embed.id}>
                    <EditableEmbed
                      embed={embed}
                      index={index}
                      issues={issues.filter((issue) => issue.path.startsWith(`embeds.${index}`))}
                      onChange={(next) => onEmbedChange(embed.id, next)}
                      onRemove={() => onEmbedRemove(embed.id)}
                      onMoveBy={(direction) => moveEmbed(index, direction)}
                      onPickMedia={onPickEmbedMedia}
                      resolveMediaUrl={resolveMediaUrl}
                    />
                  </div>
                ))}
              </SortableContext>
            </DndContext>
            <InsertBlockRow index={message.embeds.length} disabled={embedLimitReached} onInsertEmbed={onInsertEmbed} onPickFiles={onPickFiles} />
            <CanvasIssues issues={embedCountIssue} />
          </div>
        </div>
      </div>
    </section>
  )
}
