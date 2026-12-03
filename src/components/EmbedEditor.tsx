import { IconArrowDown, IconArrowUp, IconChevronDown, IconPlus, IconTrash } from '@tabler/icons-react'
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
  onMoveUp: () => void
  onMoveDown: () => void
  canMoveUp: boolean
  canMoveDown: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EmbedEditor({ embed, index, onChange, onRemove, onMoveUp, onMoveDown, canMoveUp, canMoveDown, open, onOpenChange }: EmbedEditorProps) {
  const update = (patch: Partial<EmbedState>) => onChange({ ...embed, ...patch })

  const updateField = (fieldId: string, patch: Partial<EmbedState['fields'][number]>) => {
    update({
      fields: embed.fields.map((field) => (field.id === fieldId ? { ...field, ...patch } : field)),
    })
  }

  const moveField = (fieldIndex: number, direction: -1 | 1) => {
    const target = fieldIndex + direction
    if (target < 0 || target >= embed.fields.length) return
    const fields = [...embed.fields]
    const [field] = fields.splice(fieldIndex, 1)
    fields.splice(target, 0, field)
    update({ fields })
  }

  return (
    <details className="embed-card" open={open} onToggle={(event) => onOpenChange(event.currentTarget.open)}>
      <summary>
        <span className="embed-color-dot" style={{ backgroundColor: embed.color || '#6777f2' }} />
        <span className="embed-summary-title">{embed.title.trim() || `Embed ${index + 1}`}</span>
        <span className="embed-block-actions">
          <button type="button" className="icon-button" disabled={!canMoveUp} onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onMoveUp()
          }} aria-label="Mover embed para cima">
            <IconArrowUp size={15} />
          </button>
          <button type="button" className="icon-button" disabled={!canMoveDown} onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onMoveDown()
          }} aria-label="Mover embed para baixo">
            <IconArrowDown size={15} />
          </button>
        </span>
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
        <FieldShell label="URL">
          <TextInput value={embed.url} onChange={(event) => update({ url: event.target.value })} placeholder="https://…" inputMode="url" />
        </FieldShell>
      </div>

      <FieldShell label="Descrição" count={embed.description.length} max={4096}>
        <TextArea rows={4} value={embed.description} onChange={(event) => update({ description: event.target.value })} placeholder="Texto principal do embed" />
      </FieldShell>

      <div className="embed-grid three">
        <FieldShell label="Cor">
          <ColorPicker value={embed.color} onChange={(color) => update({ color })} />
        </FieldShell>
        <FieldShell label="Data">
          <DateTimePicker value={embed.timestamp} onChange={(timestamp) => update({ timestamp })} />
        </FieldShell>
        <FieldShell label="Rodapé" count={embed.footerText.length} max={2048}>
          <TextInput value={embed.footerText} onChange={(event) => update({ footerText: event.target.value })} placeholder="rodapé" />
        </FieldShell>
      </div>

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

      <div className="embed-grid">
        <FieldShell label="Imagem">
          <TextInput value={embed.imageUrl} onChange={(event) => update({ imageUrl: event.target.value })} placeholder="https://… ou attachment://arquivo.png" inputMode="url" />
        </FieldShell>
        <FieldShell label="Miniatura">
          <TextInput value={embed.thumbnailUrl} onChange={(event) => update({ thumbnailUrl: event.target.value })} placeholder="https://… ou attachment://arquivo.png" inputMode="url" />
        </FieldShell>
      </div>

      <div className="field-list-header">
        <span>Campos</span>
        <button type="button" className="small-button" onClick={() => update({ fields: [...embed.fields, createField()] })}>
          <IconPlus size={14} /> campo
        </button>
      </div>

      {embed.fields.length ? (
        <div className="embed-fields">
          {embed.fields.map((field, fieldIndex) => (
            <div className="embed-field-row" key={field.id}>
              <TextInput value={field.name} onChange={(event) => updateField(field.id, { name: event.target.value })} placeholder="Nome" />
              <TextInput value={field.value} onChange={(event) => updateField(field.id, { value: event.target.value })} placeholder="Valor" />
              <Checkbox checked={field.inline} onChange={(event) => updateField(field.id, { inline: event.target.checked })}>
                inline
              </Checkbox>
              <span className="field-order-actions">
                <button type="button" className="icon-button" disabled={fieldIndex === 0} onClick={() => moveField(fieldIndex, -1)} aria-label="Mover campo para cima">
                  <IconArrowUp size={13} />
                </button>
                <button type="button" className="icon-button" disabled={fieldIndex === embed.fields.length - 1} onClick={() => moveField(fieldIndex, 1)} aria-label="Mover campo para baixo">
                  <IconArrowDown size={13} />
                </button>
              </span>
              <button type="button" className="icon-button" onClick={() => update({ fields: embed.fields.filter((item) => item.id !== field.id) })} aria-label="Remover campo">
                <IconTrash size={15} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty-note">Sem campos. Eles são opcionais.</p>
      )}
    </details>
  )
}
