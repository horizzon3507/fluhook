import { EmbedImage } from './EmbedImage'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { restrictToParentElement } from '@dnd-kit/modifiers'
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  IconChevronRight,
  IconX,
  IconGripVertical,
  IconLink,
  IconPlus,
  IconUpload,
  IconSettings,
  IconTrash,
  MediaIcon,
} from '../DuoIcons'
import type { EmbedMediaKey, EmbedState, ValidationIssue } from '../types'
import { DEFAULT_EMBED_COLOR, createField } from '../lib/payload'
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
  onPickMedia: (embedId: string, key: EmbedMediaKey) => void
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
        <IconGripVertical size={17} />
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
        Inline
      </button>
      <button type="button" className="canvas-icon-button danger" onClick={onRemove} aria-label={`Remover campo ${fieldIndex + 1}`}>
        <IconTrash size={17} />
      </button>
    </div>
  )
}

export function EditableEmbed({ embed, index, issues, onChange, onRemove, onMoveBy, onPickMedia, resolveMediaUrl }: EditableEmbedProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: embed.id })
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [authorOpen, setAuthorOpen] = useState(Boolean(embed.authorName || embed.authorUrl || embed.authorIconUrl))
  const mediaPopup = useRef<HTMLDivElement>(null)
  const [mediaMenu, setMediaMenu] = useState<{ key: EmbedMediaKey; mode: 'choose' | 'link' } | null>(null)
  const [mediaLinkDraft, setMediaLinkDraft] = useState('')
  const [menuPosition, setMenuPosition] = useState<{ opensUp: boolean; maxHeight: number | null }>({
    opensUp: false,
    maxHeight: null,
  })
  const root = useRef<HTMLElement>(null)
  const remove = useRef(onRemove)
  useLayoutEffect(() => { remove.current = onRemove }, [onRemove])
  const settingsTrigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const footerMenu = mediaMenu?.key === 'footerIconUrl'
  const actionsRoot = useRef<HTMLDivElement>(null)
  const footerRoot = useRef<HTMLDivElement>(null)
  const mediaMenuRoot = footerMenu ? footerRoot : actionsRoot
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

  useLayoutEffect(() => {
    const popup = mediaPopup.current
    const trigger = mediaMenuRoot.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')
    const canvas = trigger?.closest('.editable-chat-canvas')
    if (!mediaMenu || !popup || !trigger || !canvas) return
    const workspace = canvas.closest('.workspace-layout')
    popup.showPopover?.()
    const position = () => {
      const anchor = trigger.getBoundingClientRect()
      const bounds = canvas.getBoundingClientRect()
      const top = Math.max(0, bounds.top, workspace?.getBoundingClientRect().top ?? 0) + 5
      const bottom = Math.min(window.innerHeight, bounds.bottom) - 5
      if (anchor.bottom < top || anchor.top > bottom) {
        setMediaMenu(null)
        return
      }
      popup.style.maxWidth = `${bounds.width - 16}px`
      const below = bottom - anchor.bottom - 5
      const above = anchor.top - top - 5
      const up = below < popup.scrollHeight + 2 && above > below
      popup.style.maxHeight = `${Math.max(40, up ? above : below)}px`
      popup.style.top = `${up ? anchor.top - popup.offsetHeight - 5 : anchor.bottom + 5}px`
      popup.style.left = `${Math.max(bounds.left + 8, Math.min(anchor.left, bounds.right - popup.offsetWidth - 8))}px`
    }
    position()
    popup.querySelector<HTMLElement>('[data-initial-focus]')?.focus({ preventScroll: true })
    const observer = new ResizeObserver(position)
    observer.observe(canvas)
    observer.observe(popup)
    window.addEventListener('scroll', position, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', position, true)
      popup.hidePopover?.()
    }
  }, [mediaMenu, mediaMenuRoot])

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
    menuNode.focus({ preventScroll: true })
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

  const toggleMediaMenu = (key: EmbedMediaKey) => {
    if (mediaMenu?.key === key) {
      setMediaMenu(null)
      return
    }
    const current = embed[key].trim()
    setMediaLinkDraft(current)
    setMediaMenu({ key, mode: 'choose' })
  }

  const dismissSettings = () => {
    setSettingsOpen(false)
    settingsTrigger.current?.focus()
  }

  const dismissMedia = () => {
    mediaMenuRoot.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus()
    setMediaMenu(null)
  }

  const applyMediaLink = () => {
    if (!mediaMenu) return
    const value = mediaLinkDraft.trim()
    update({ [mediaMenu.key]: value })
    dismissMedia()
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

  const mediaDialog = mediaMenu ? (
    <div
      ref={mediaPopup}
      popover="manual"
      className={mediaMenu.mode === 'link' ? 'embed-media-menu link-entry' : 'embed-media-menu'}
      role="dialog"
      aria-label={mediaMenu.key === 'imageUrl' ? 'Adicionar imagem' : mediaMenu.key === 'thumbnailUrl' ? 'Adicionar miniatura' : 'Adicionar ícone do rodapé'}
      onKeyDown={(event) => {
        if (event.key === 'Escape') dismissMedia()
      }}
    >
      {mediaMenu.mode === 'choose' ? (
        <>
          <button data-initial-focus type="button" onClick={() => setMediaMenu({ ...mediaMenu, mode: 'link' })}>
            <IconLink size={17} /> Inserir link
          </button>
          <button type="button" onClick={() => {
            dismissMedia()
            onPickMedia(embed.id, mediaMenu.key)
          }}>
            <IconUpload size={17} /> Enviar arquivo
          </button>
          {embed[mediaMenu.key].trim() && !footerMenu && (
            <input
              aria-label="Texto alternativo"
              placeholder="Texto alternativo"
              value={mediaMenu.key === 'imageUrl' ? embed.imageAlt : embed.thumbnailAlt}
              onChange={event => update(mediaMenu.key === 'imageUrl'
                ? { imageAlt: event.target.value } : { thumbnailAlt: event.target.value })}
            />
          )}
          {embed[mediaMenu.key].trim() && (
            <button type="button" onClick={() => {
              update({ [mediaMenu.key]: '' })
              dismissMedia()
            }}><IconTrash size={16} /> Remover</button>
          )}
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
            aria-label={mediaMenu.key === 'imageUrl' ? 'Link da imagem' : mediaMenu.key === 'thumbnailUrl' ? 'Link da miniatura' : 'Link do ícone do rodapé'}
            data-initial-focus
          />
          <button type="button" onClick={applyMediaLink}>Aplicar</button>
        </>
      )}
    </div>
  ) : null

  return (
    <article
      ref={(node) => {
        setNodeRef(node)
        root.current = node
      }}
      className={isDragging ? 'canvas-embed dragging' : 'canvas-embed'}
      style={{ transform: CSS.Transform.toString(transform), transition, borderInlineStartColor: embed.color || DEFAULT_EMBED_COLOR, zIndex: isDragging ? 4 : undefined }}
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
          <IconGripVertical size={17} />
        </button>
        <span>Embed {index + 1}</span>
        <button
          type="button"
          className={settingsOpen ? 'canvas-icon-button active' : 'canvas-icon-button'}
          onClick={() => setSettingsOpen((current) => !current)}
          ref={settingsTrigger}
          aria-haspopup="dialog"
          aria-expanded={settingsOpen}
          aria-label={`Configurar embed ${index + 1}`}
        >
          <IconSettings size={17} />
        </button>
        <button type="button" className="canvas-icon-button danger" onClick={() => {
          const node = root.current
          if (!node || matchMedia('(prefers-reduced-motion: reduce)').matches) return onRemove()
          node.inert = true
          node.animate([{ opacity: 1 }, { opacity: 0, translate: '12px 0', scale: .97 }],
            { duration: 150, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
              if (node.isConnected) remove.current()
            }
        }} aria-label={`Remover embed ${index + 1}`}>
          <IconTrash size={17} />
        </button>
      </div>

      {settingsOpen ? (
        <div
          ref={menu}
          role="dialog"
          onBlur={event => {
            if (event.relatedTarget && event.relatedTarget !== settingsTrigger.current && !event.currentTarget.contains(event.relatedTarget)) {
              setSettingsOpen(false)
            }
          }}
          aria-label={`Configurações do embed ${index + 1}`}
          tabIndex={-1}
          onKeyDown={event => {
            if (event.key !== 'Escape' || event.defaultPrevented) return
            dismissSettings()
          }}
          className={menuPosition.opensUp ? 'embed-context-menu upward' : 'embed-context-menu'}
          style={{ maxHeight: menuPosition.maxHeight ? `${menuPosition.maxHeight}px` : undefined }}
        >
          <div className="context-menu-heading">
            <strong>Embed {index + 1}</strong>
            <button type="button" className="icon-button" onClick={dismissSettings} aria-label="Fechar configurações">
              <IconX size={20} />
            </button>
          </div>
          <div className="context-grid embed-pickers">
            <div className="field-shell">
              <span className="field-heading">Cor</span>
              <ColorPicker value={embed.color} onChange={(color) => update({ color })} />
            </div>
            <div className="field-shell">
              <span className="field-heading">Data</span>
              <DateTimePicker value={embed.timestamp} onChange={(timestamp) => update({ timestamp })} />
            </div>
          </div>
          <FieldShell label="URL do título">
            <TextInput value={embed.url} onChange={(event) => update({ url: event.target.value })} placeholder="https://…" inputMode="url" />
          </FieldShell>
          <details className="context-section" open={authorOpen} onToggle={(event) => setAuthorOpen(event.currentTarget.open)}>
            <summary><IconChevronRight size={16} /> Autor</summary>
            <div className="context-grid three">
              <TextInput value={embed.authorName} onChange={(event) => update({ authorName: event.target.value })} placeholder="Nome" aria-label="Nome do autor" />
              <TextInput value={embed.authorUrl} onChange={(event) => update({ authorUrl: event.target.value })} placeholder="URL" inputMode="url" aria-label="URL do autor" />
              <TextInput value={embed.authorIconUrl} onChange={(event) => update({ authorIconUrl: event.target.value })} placeholder="Ícone" inputMode="url" aria-label="Ícone do autor" />
            </div>
          </details>
          <InlineIssues issues={advancedIssues} />
        </div>
      ) : null}

      <div className="canvas-embed-main">
        {embed.authorName.trim() ? (
          <div className="preview-embed-author">
            {embed.authorIconUrl.trim() ? <EmbedImage src={embed.authorIconUrl} alt="" /> : null}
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

        <div className="embed-inline-actions" ref={actionsRoot} onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMediaMenu(null)
        }}>
          <button type="button" onClick={() => update({ fields: [...embed.fields, createField()] })} disabled={embed.fields.length >= 25}>
            <IconPlus size={17} /> Campo <span>({embed.fields.length}/25)</span>
          </button>
          <button type="button" aria-haspopup="dialog" onClick={() => toggleMediaMenu('imageUrl')} aria-expanded={mediaMenu?.key === 'imageUrl'}>
            <MediaIcon size={16} /> Imagem
          </button>
          <button type="button" aria-haspopup="dialog" onClick={() => toggleMediaMenu('thumbnailUrl')} aria-expanded={mediaMenu?.key === 'thumbnailUrl'}>
            <MediaIcon size={16} /> Miniatura
          </button>
          {!footerMenu && mediaDialog}
        </div>

        {embed.imageUrl.trim() ? (
          <div className="preview-image-frame">
            <EmbedImage src={resolveMediaUrl(embed.imageUrl)} alt={embed.imageAlt || 'Imagem do embed'} fallback={<span>{embed.imageAlt || 'Imagem indisponível'}</span>} />
          </div>
        ) : null}

        <div className="embed-footer-editor embed-inline-actions" ref={footerRoot} onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMediaMenu(null)
        }}>
          <button type="button" className="footer-icon-trigger" aria-label="Ícone do rodapé" title="Ícone do rodapé"
            aria-haspopup="dialog" onClick={() => toggleMediaMenu('footerIconUrl')} aria-expanded={footerMenu}>
            {embed.footerIconUrl.trim()
              ? <EmbedImage src={resolveMediaUrl(embed.footerIconUrl.trim())} alt="" fallback={<MediaIcon size={16} />} />
              : <MediaIcon size={16} />}
          </button>
          <input
            value={embed.footerText}
            onChange={(event) => update({ footerText: event.target.value })}
            placeholder="Rodapé"
            aria-label={`Rodapé do embed ${index + 1}`}
          />
          {footerMenu && mediaDialog}
        </div>
        <InlineIssues issues={footerIssues} />
      </div>

      {embed.thumbnailUrl.trim() ? <EmbedImage className="preview-thumbnail" src={resolveMediaUrl(embed.thumbnailUrl)} alt={embed.thumbnailAlt || 'Miniatura'} /> : null}
    </article>
  )
}
