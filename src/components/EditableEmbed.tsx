import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { restrictToParentElement } from '@dnd-kit/modifiers'
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  IconChevronDown,
  IconGripVertical,
  IconLink,
  IconPhotoPlus,
  IconPlus,
  IconUpload,
  IconSettings,
  IconTrash,
} from '@tabler/icons-react'
import type { EmbedState, ValidationIssue } from '../types'
import { createField } from '../lib/payload'
import { useClickOutside } from '../lib/useClickOutside'
import { ColorPicker } from './ColorPicker'
import { DateTimePicker } from './DateTimePicker'
import { FieldShell, TextInput } from './Field'
import { MarkdownEditable } from './MarkdownEditable'

interface EditableEmbedProps {
  embed: EmbedState
  index: number
  issues: ValidationIssue[]
  onChange: (embed: EmbedState) => void
  onRemove: () => void
  onMoveBy: (direction: -1 | 1) => void
  onPickMedia: (embedId: string, key: 'imageUrl' | 'thumbnailUrl') => void
  resolveMediaUrl: (source: string) => string
}

interface SortableVisualFieldProps {
  embedId: string
  field: EmbedState['fields'][number]
  fieldIndex: number
  onPatch: (patch: Partial<EmbedState['fields'][number]>) => void
  onRemove: () => void
}

const issueMatches = (issuePath: string, suffixes: string[]) =>
  suffixes.some((suffix) => issuePath === suffix || issuePath.startsWith(`${suffix}.`))

function InlineIssues({ issues }: { issues: ValidationIssue[] }) {
  if (!issues.length) return null
  return (
    <div className="inline-issues" role="alert">
      {issues.slice(0, 2).map((issue) => <span key={`${issue.path}-${issue.message}`}>{issue.message}</span>)}
    </div>
  )
}

function SortableVisualField({ field, fieldIndex, onPatch, onRemove }: SortableVisualFieldProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id })

  return (
    <div
      ref={setNodeRef}
      className={`visual-field${field.inline ? ' inline' : ''}${isDragging ? ' dragging' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 3 : undefined }}
    >
      <button
        type="button"
        className="canvas-grip field-grip"
        {...attributes}
        {...listeners}
        aria-label={`Arrastar campo ${fieldIndex + 1} para reordenar`}
        title="Arrastar para reordenar"
      >
        <IconGripVertical size={13} />
      </button>
      <input
        value={field.name}
        onChange={(event) => onPatch({ name: event.target.value })}
        placeholder="Campo"
        aria-label={`Nome do campo ${fieldIndex + 1}`}
      />
      <textarea
        value={field.value}
        onChange={(event) => onPatch({ value: event.target.value })}
        placeholder="Valor"
        aria-label={`Valor do campo ${fieldIndex + 1}`}
        rows={1}
      />
      <button
        type="button"
        className={field.inline ? 'inline-toggle active' : 'inline-toggle'}
        onClick={() => onPatch({ inline: !field.inline })}
        aria-pressed={field.inline}
        aria-label={`Alternar campo ${fieldIndex + 1} inline`}
        title="Campo inline"
      >
        inline
      </button>
      <button type="button" className="canvas-icon-button danger" onClick={onRemove} aria-label={`Remover campo ${fieldIndex + 1}`}>
        <IconTrash size={14} />
      </button>
    </div>
  )
}

export function EditableEmbed({ embed, index, issues, onChange, onRemove, onMoveBy, onPickMedia, resolveMediaUrl }: EditableEmbedProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: embed.id })
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [authorOpen, setAuthorOpen] = useState(Boolean(embed.authorName || embed.authorUrl || embed.authorIconUrl))
  const [mediaOpen, setMediaOpen] = useState(Boolean(embed.imageUrl || embed.thumbnailUrl))
  const [mediaMenu, setMediaMenu] = useState<{ key: 'imageUrl' | 'thumbnailUrl'; mode: 'choose' | 'link' } | null>(null)
  const [mediaLinkDraft, setMediaLinkDraft] = useState('')
  const [menuPosition, setMenuPosition] = useState<{ opensUp: boolean; maxHeight: number | null }>({
    opensUp: false,
    maxHeight: null,
  })
  const root = useRef<HTMLElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const mediaMenuRoot = useRef<HTMLDivElement>(null)
  useClickOutside(root, settingsOpen, () => setSettingsOpen(false))
  useClickOutside(mediaMenuRoot, Boolean(mediaMenu), () => setMediaMenu(null))

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const update = (patch: Partial<EmbedState>) => onChange({ ...embed, ...patch })

  useEffect(() => {
    if (embed.authorName || embed.authorUrl || embed.authorIconUrl) setAuthorOpen(true)
  }, [embed.authorName, embed.authorUrl, embed.authorIconUrl])

  useEffect(() => {
    if (embed.imageUrl || embed.thumbnailUrl) setMediaOpen(true)
  }, [embed.imageUrl, embed.thumbnailUrl])

  useLayoutEffect(() => {
    if (!settingsOpen) return
    const embedNode = root.current
    const menuNode = menu.current
    const canvas = embedNode?.closest('.chat-canvas')
    if (!embedNode || !menuNode || !canvas) return

    const updateDirection = () => {
      const embedRect = embedNode.getBoundingClientRect()
      const canvasRect = canvas.getBoundingClientRect()
      const downAvailable = Math.max(0, canvasRect.bottom - 8 - (embedRect.top + 32))
      const upAvailable = Math.max(0, embedRect.top - (canvasRect.top + 8))
      const opensUp = upAvailable > downAvailable
      const sideAvailable = opensUp ? upAvailable : downAvailable
      const maxHeight = Math.max(1, Math.min(590, window.innerHeight - 190, Math.floor(sideAvailable)))
      menuNode.style.maxHeight = `${maxHeight}px`
      setMenuPosition((current) =>
        current.opensUp === opensUp && current.maxHeight === maxHeight
          ? current
          : { opensUp, maxHeight }
      )
    }

    updateDirection()
    const resizeObserver = new ResizeObserver(updateDirection)
    resizeObserver.observe(menuNode)
    canvas.addEventListener('scroll', updateDirection, { passive: true })
    window.addEventListener('resize', updateDirection)
    return () => {
      resizeObserver.disconnect()
      canvas.removeEventListener('scroll', updateDirection)
      window.removeEventListener('resize', updateDirection)
    }
  }, [settingsOpen])

  const toggleMediaMenu = (key: 'imageUrl' | 'thumbnailUrl') => {
    if (mediaMenu?.key === key) {
      setMediaMenu(null)
      return
    }
    const current = embed[key].trim()
    setMediaLinkDraft(current.startsWith('http://') || current.startsWith('https://') ? current : '')
    setMediaMenu({ key, mode: 'choose' })
  }

  const applyMediaLink = () => {
    if (!mediaMenu) return
    const value = mediaLinkDraft.trim()
    update(mediaMenu.key === 'imageUrl' ? { imageUrl: value } : { thumbnailUrl: value })
    setMediaOpen(true)
    setMediaMenu(null)
  }

  const updateField = (fieldId: string, patch: Partial<EmbedState['fields'][number]>) => {
    update({
      fields: embed.fields.map((field) => (field.id === fieldId ? { ...field, ...patch } : field)),
    })
  }

  const reorderFields = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const fromIndex = embed.fields.findIndex((field) => field.id === active.id)
    const targetIndex = embed.fields.findIndex((field) => field.id === over.id)
    if (fromIndex < 0 || targetIndex < 0) return
    update({ fields: arrayMove(embed.fields, fromIndex, targetIndex) })
  }

  const titleIssues = issues.filter((issue) => issueMatches(issue.path, [`embeds.${index}.title`, `embeds.${index}.url`]))
  const descriptionIssues = issues.filter((issue) => issue.path === `embeds.${index}.description`)
  const fieldIssues = issues.filter((issue) => issue.path.startsWith(`embeds.${index}.fields`))
  const footerIssues = issues.filter((issue) => issue.path.startsWith(`embeds.${index}.footer`))
  const advancedIssues = issues.filter((issue) =>
    !titleIssues.includes(issue) && !descriptionIssues.includes(issue) && !fieldIssues.includes(issue) && !footerIssues.includes(issue)
  )

  return (
    <article
      ref={(node) => {
        setNodeRef(node)
        root.current = node
      }}
      className={isDragging ? 'canvas-embed dragging' : 'canvas-embed'}
      style={{ transform: CSS.Transform.toString(transform), transition, borderInlineStartColor: embed.color || '#6777f2', zIndex: isDragging ? 4 : undefined }}
      aria-label={`Embed ${index + 1}`}
    >
      <ColorPicker
        value={embed.color}
        onChange={(color) => update({ color })}
        className="embed-color-picker"
        triggerClassName="embed-color-trigger"
        ariaLabel={`Mudar cor do embed ${index + 1}`}
        triggerContent={<span className="sr-only">Mudar cor</span>}
      />
      <div className="canvas-block-actions">
        <button
          type="button"
          className="canvas-grip"
          {...attributes}
          {...listeners}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
            event.preventDefault()
            event.stopPropagation()
            onMoveBy(event.key === 'ArrowUp' ? -1 : 1)
          }}
          aria-label={`Arrastar embed ${index + 1} para reordenar, ou use as setas`}
          title="Arrastar para reordenar, ou use as setas"
        >
          <IconGripVertical size={14} />
        </button>
        <span>embed {index + 1}</span>
        <button
          type="button"
          className={settingsOpen ? 'canvas-icon-button active' : 'canvas-icon-button'}
          onClick={() => setSettingsOpen((current) => !current)}
          aria-expanded={settingsOpen}
          aria-label={`Configurar embed ${index + 1}`}
        >
          <IconSettings size={14} />
        </button>
        <button type="button" className="canvas-icon-button danger" onClick={onRemove} aria-label={`Remover embed ${index + 1}`}>
          <IconTrash size={14} />
        </button>
      </div>

      {settingsOpen ? (
        <div
          ref={menu}
          className={menuPosition.opensUp ? 'embed-context-menu upward' : 'embed-context-menu'}
          style={{ maxHeight: menuPosition.maxHeight ? `${menuPosition.maxHeight}px` : undefined }}
        >
          <div className="context-menu-heading">
            <strong>Embed {index + 1}</strong>
            <IconChevronDown size={14} />
          </div>
          <div className="context-grid">
            <FieldShell label="Cor">
              <ColorPicker value={embed.color} onChange={(color) => update({ color })} />
            </FieldShell>
            <FieldShell label="Data">
              <DateTimePicker value={embed.timestamp} onChange={(timestamp) => update({ timestamp })} />
            </FieldShell>
          </div>
          <FieldShell label="URL do título">
            <TextInput value={embed.url} onChange={(event) => update({ url: event.target.value })} placeholder="https://…" inputMode="url" />
          </FieldShell>
          <details className="context-section" open={authorOpen} onToggle={(event) => setAuthorOpen(event.currentTarget.open)}>
            <summary>Autor</summary>
            <div className="context-grid three">
              <TextInput value={embed.authorName} onChange={(event) => update({ authorName: event.target.value })} placeholder="Nome" aria-label="Nome do autor" />
              <TextInput value={embed.authorUrl} onChange={(event) => update({ authorUrl: event.target.value })} placeholder="URL" inputMode="url" aria-label="URL do autor" />
              <TextInput value={embed.authorIconUrl} onChange={(event) => update({ authorIconUrl: event.target.value })} placeholder="Ícone" inputMode="url" aria-label="Ícone do autor" />
            </div>
          </details>
          <details className="context-section" open={mediaOpen} onToggle={(event) => setMediaOpen(event.currentTarget.open)}>
            <summary>Mídia</summary>
            <div className="context-grid">
              <TextInput value={embed.imageUrl} onChange={(event) => update({ imageUrl: event.target.value })} placeholder="imagem https://… ou attachment://arquivo.png" inputMode="url" aria-label="Imagem do embed" />
              <TextInput value={embed.thumbnailUrl} onChange={(event) => update({ thumbnailUrl: event.target.value })} placeholder="miniatura https://… ou attachment://arquivo.png" inputMode="url" aria-label="Miniatura do embed" />
              <TextInput value={embed.imageAlt} onChange={(event) => update({ imageAlt: event.target.value })} placeholder="alt da imagem" aria-label="Texto alternativo da imagem" />
              <TextInput value={embed.thumbnailAlt} onChange={(event) => update({ thumbnailAlt: event.target.value })} placeholder="alt da miniatura" aria-label="Texto alternativo da miniatura" />
            </div>
          </details>
          <FieldShell label="Ícone do rodapé">
            <TextInput value={embed.footerIconUrl} onChange={(event) => update({ footerIconUrl: event.target.value })} placeholder="https://…" inputMode="url" />
          </FieldShell>
          <InlineIssues issues={advancedIssues} />
        </div>
      ) : null}

      <div className="canvas-embed-main">
        {embed.authorName.trim() ? (
          <div className="preview-embed-author">
            {embed.authorIconUrl.trim() ? <img src={embed.authorIconUrl} alt="" /> : null}
            <span>{embed.authorName}</span>
          </div>
        ) : null}

        <input
          className="embed-title-editor"
          value={embed.title}
          onChange={(event) => update({ title: event.target.value })}
          placeholder="Título do embed"
          aria-label={`Título do embed ${index + 1}`}
          maxLength={300}
        />
        <InlineIssues issues={titleIssues} />

        <MarkdownEditable
          className="embed-description-editor"
          value={embed.description}
          onChange={(description) => update({ description })}
          placeholder="Descrição com markdown do Fluxer…"
          ariaLabel={`Descrição do embed ${index + 1}`}
          rows={embed.description.length > 90 ? 4 : 2}
        />
        <InlineIssues issues={descriptionIssues} />

        {embed.fields.length ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToParentElement]} onDragEnd={reorderFields}>
            <SortableContext items={embed.fields.map((field) => field.id)} strategy={rectSortingStrategy}>
              <div className="visual-fields">
                {embed.fields.map((field, fieldIndex) => (
                  <SortableVisualField
                    embedId={embed.id}
                    field={field}
                    fieldIndex={fieldIndex}
                    key={field.id}
                    onPatch={(patch) => updateField(field.id, patch)}
                    onRemove={() => update({ fields: embed.fields.filter((item) => item.id !== field.id) })}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : null}
        <InlineIssues issues={fieldIssues} />

        <div className="embed-inline-actions" ref={mediaMenuRoot}>
          <button type="button" onClick={() => update({ fields: [...embed.fields, createField()] })} disabled={embed.fields.length >= 25}>
            <IconPlus size={13} /> campo <span>({embed.fields.length}/25)</span>
          </button>
          <button type="button" onClick={() => toggleMediaMenu('imageUrl')} aria-expanded={mediaMenu?.key === 'imageUrl'}>
            <IconPhotoPlus size={13} /> imagem
          </button>
          <button type="button" onClick={() => toggleMediaMenu('thumbnailUrl')} aria-expanded={mediaMenu?.key === 'thumbnailUrl'}>
            <IconPhotoPlus size={13} /> miniatura
          </button>
          {mediaMenu ? (
            <div
              className="embed-media-menu"
              role="dialog"
              aria-label={mediaMenu.key === 'imageUrl' ? 'Adicionar imagem' : 'Adicionar miniatura'}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setMediaMenu(null)
              }}
            >
              {mediaMenu.mode === 'choose' ? (
                <>
                  <button type="button" onClick={() => setMediaMenu({ ...mediaMenu, mode: 'link' })}>
                    <IconLink size={13} /> inserir link
                  </button>
                  <button type="button" onClick={() => {
                    setMediaMenu(null)
                    onPickMedia(embed.id, mediaMenu.key)
                  }}>
                    <IconUpload size={13} /> enviar arquivo
                  </button>
                </>
              ) : (
                <>
                  <input
                    value={mediaLinkDraft}
                    onChange={(event) => setMediaLinkDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        applyMediaLink()
                      }
                    }}
                    placeholder="https://…"
                    inputMode="url"
                    aria-label={mediaMenu.key === 'imageUrl' ? 'Link da imagem' : 'Link da miniatura'}
                    autoFocus
                  />
                  <button type="button" onClick={applyMediaLink}>aplicar</button>
                </>
              )}
            </div>
          ) : null}
        </div>

        {embed.imageUrl.trim() ? (
          <div className="preview-image-frame">
            <img src={resolveMediaUrl(embed.imageUrl)} alt={embed.imageAlt || 'Imagem do embed'} />
          </div>
        ) : null}

        <div className="embed-footer-editor">
          {embed.footerIconUrl.trim() ? <img src={embed.footerIconUrl} alt="" /> : null}
          <input
            value={embed.footerText}
            onChange={(event) => update({ footerText: event.target.value })}
            placeholder="Rodapé"
            aria-label={`Rodapé do embed ${index + 1}`}
          />
        </div>
        <InlineIssues issues={footerIssues} />
      </div>

      {embed.thumbnailUrl.trim() ? <img className="preview-thumbnail" src={resolveMediaUrl(embed.thumbnailUrl)} alt={embed.thumbnailAlt || 'Miniatura'} /> : null}
    </article>
  )
}
