import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { IconChevronDown, IconGripVertical, IconPlus, IconTrash } from '@tabler/icons-react'
import type { EmbedState } from '../types'
import { createField } from '../lib/payload'
import { Checkbox } from './Checkbox'
import { ColorPicker } from './ColorPicker'
import { DateTimePicker } from './DateTimePicker'
import { FieldShell, TextArea, TextInput } from './Field'

interface EmbedEditorProps {
  embed: EmbedState
  index: number
  onChange: (embed: EmbedState) => void
  onRemove: () => void
  onMoveBy: (direction: -1 | 1) => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface SortableFieldRowProps {
  field: EmbedState['fields'][number]
  fieldIndex: number
  onPatch: (patch: Partial<EmbedState['fields'][number]>) => void
  onRemove: () => void
}

function SortableFieldRow({ field, fieldIndex, onPatch, onRemove }: SortableFieldRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id })

  return (
    <div
      ref={setNodeRef}
      className={isDragging ? 'embed-field-row dragging' : 'embed-field-row'}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 3 : undefined }}
    >
      <button
        type="button"
        className="field-drag-handle"
        {...attributes}
        {...listeners}
        aria-label={`Arrastar campo ${fieldIndex + 1} para reordenar`}
        title="Arrastar para reordenar"
      >
        <IconGripVertical size={15} />
      </button>
      <TextInput value={field.name} onChange={(event) => onPatch({ name: event.target.value })} placeholder="Nome" />
      <TextInput value={field.value} onChange={(event) => onPatch({ value: event.target.value })} placeholder="Valor" />
      <Checkbox checked={field.inline} onChange={(event) => onPatch({ inline: event.target.checked })}>
        inline
      </Checkbox>
      <button type="button" className="icon-button" onClick={onRemove} aria-label="Remover campo">
        <IconTrash size={15} />
      </button>
    </div>
  )
}

export function EmbedEditor({ embed, index, onChange, onRemove, onMoveBy, open, onOpenChange }: EmbedEditorProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: embed.id })
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const update = (patch: Partial<EmbedState>) => onChange({ ...embed, ...patch })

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

  return (
    <details
      ref={setNodeRef}
      className={isDragging ? 'embed-card dragging' : 'embed-card'}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 3 : undefined }}
      open={open}
      onToggle={(event) => onOpenChange(event.currentTarget.open)}
    >
      <summary>
        <button
          type="button"
          className="embed-drag-handle"
          {...attributes}
          {...listeners}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
            event.preventDefault()
            event.stopPropagation()
            onMoveBy(event.key === 'ArrowUp' ? -1 : 1)
          }}
          aria-label={`Arrastar embed ${index + 1} para reordenar, ou use as setas`}
          title="Arrastar para reordenar, ou use as setas"
        >
          <IconGripVertical size={15} />
        </button>
        <span className="embed-summary-title">{embed.title.trim() || `Embed ${index + 1}`}</span>
        <span className="embed-chevron" aria-hidden="true"><IconChevronDown size={15} /></span>
        <button type="button" className="icon-button danger" onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          onRemove()
        }} aria-label="Remover embed">
          <IconTrash size={16} />
        </button>
      </summary>

      <div className="embed-grid">
        <FieldShell label="Título" count={embed.title.length} max={256}>
          <TextInput value={embed.title} onChange={(event) => update({ title: event.target.value })} placeholder="Título do embed" />
        </FieldShell>
        <FieldShell label="Cor">
          <ColorPicker value={embed.color} onChange={(color) => update({ color })} />
        </FieldShell>
      </div>

      <FieldShell label="Descrição" count={embed.description.length} max={4096}>
        <TextArea rows={4} value={embed.description} onChange={(event) => update({ description: event.target.value })} placeholder="Texto principal do embed" />
      </FieldShell>

      <details className="embed-section">
        <summary>Link e data{embed.url || embed.timestamp ? ' · configurado' : ''}</summary>
        <div className="embed-grid">
        <FieldShell label="URL">
          <TextInput value={embed.url} onChange={(event) => update({ url: event.target.value })} placeholder="https://…" inputMode="url" />
        </FieldShell>
        <FieldShell label="Data">
          <DateTimePicker value={embed.timestamp} onChange={(timestamp) => update({ timestamp })} />
        </FieldShell>
        </div>
      </details>

      <details className="embed-section">
        <summary>Autor{embed.authorName || embed.authorUrl || embed.authorIconUrl ? ' · configurado' : ''}</summary>
      <div className="embed-grid three">
        <FieldShell label="Autor" count={embed.authorName.length} max={256}>
          <TextInput value={embed.authorName} onChange={(event) => update({ authorName: event.target.value })} placeholder="Nome" />
        </FieldShell>
        <FieldShell label="URL do autor">
          <TextInput value={embed.authorUrl} onChange={(event) => update({ authorUrl: event.target.value })} placeholder="https://…" inputMode="url" />
        </FieldShell>
        <FieldShell label="Ícone do autor">
          <TextInput value={embed.authorIconUrl} onChange={(event) => update({ authorIconUrl: event.target.value })} placeholder="https://…" inputMode="url" />
        </FieldShell>
      </div>
      </details>

      <details className="embed-section">
        <summary>Mídia{embed.imageUrl || embed.thumbnailUrl ? ' · configurado' : ''}</summary>
      <div className="embed-grid">
        <FieldShell label="Imagem">
          <TextInput value={embed.imageUrl} onChange={(event) => update({ imageUrl: event.target.value })} placeholder="https://… ou attachment://arquivo.png" inputMode="url" />
        </FieldShell>
        <FieldShell label="Miniatura">
          <TextInput value={embed.thumbnailUrl} onChange={(event) => update({ thumbnailUrl: event.target.value })} placeholder="https://… ou attachment://arquivo.png" inputMode="url" />
        </FieldShell>
      </div>
      </details>

      <details className="embed-section">
        <summary>Rodapé{embed.footerText ? ' · configurado' : ''}</summary>
        <FieldShell label="Rodapé" count={embed.footerText.length} max={2048}>
          <TextInput value={embed.footerText} onChange={(event) => update({ footerText: event.target.value })} placeholder="rodapé" />
        </FieldShell>
      </details>

      <details className="embed-section">
        <summary>Campos ({embed.fields.length})</summary>
      <div className="field-list-header">
        <span>Campos opcionais</span>
        <button type="button" className="small-button" onClick={() => update({ fields: [...embed.fields, createField()] })}>
          <IconPlus size={14} /> campo
        </button>
      </div>

      {embed.fields.length ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis, restrictToParentElement]} onDragEnd={reorderFields}>
          <SortableContext items={embed.fields.map((field) => field.id)} strategy={verticalListSortingStrategy}>
            <div className="embed-fields">
              {embed.fields.map((field, fieldIndex) => (
                <SortableFieldRow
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
      ) : (
        <p className="empty-note">Sem campos. Eles são opcionais.</p>
      )}
      </details>
    </details>
  )
}
