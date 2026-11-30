import { Plus, Trash2 } from 'lucide-react'
import type { EmbedState } from '../types'
import { createField } from '../lib/payload'
import { FieldShell, TextArea, TextInput } from './Field'

interface EmbedEditorProps {
  embed: EmbedState
  index: number
  onChange: (embed: EmbedState) => void
  onRemove: () => void
}

export function EmbedEditor({ embed, index, onChange, onRemove }: EmbedEditorProps) {
  const update = (patch: Partial<EmbedState>) => onChange({ ...embed, ...patch })

  const updateField = (fieldId: string, patch: Partial<EmbedState['fields'][number]>) => {
    update({
      fields: embed.fields.map((field) => (field.id === fieldId ? { ...field, ...patch } : field)),
    })
  }

  return (
    <details className="embed-card" open={index === 0}>
      <summary>
        <span className="embed-color-dot" style={{ backgroundColor: embed.color || '#6777f2' }} />
        <span className="embed-summary-title">{embed.title.trim() || `Embed ${index + 1}`}</span>
        <button type="button" className="icon-button danger" onClick={(event) => {
          event.preventDefault()
          onRemove()
        }} aria-label="Remover embed">
          <Trash2 size={16} />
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
          <span className="color-control">
            <input type="color" value={embed.color || '#6777f2'} onChange={(event) => update({ color: event.target.value })} aria-label="Cor do embed" />
            <TextInput value={embed.color} onChange={(event) => update({ color: event.target.value })} placeholder="#6777f2" />
          </span>
        </FieldShell>
        <FieldShell label="Data">
          <TextInput type="datetime-local" value={embed.timestamp} onChange={(event) => update({ timestamp: event.target.value })} />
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
          <Plus size={14} /> campo
        </button>
      </div>

      {embed.fields.length ? (
        <div className="embed-fields">
          {embed.fields.map((field) => (
            <div className="embed-field-row" key={field.id}>
              <TextInput value={field.name} onChange={(event) => updateField(field.id, { name: event.target.value })} placeholder="Nome" />
              <TextInput value={field.value} onChange={(event) => updateField(field.id, { value: event.target.value })} placeholder="Valor" />
              <label className="check-line">
                <input type="checkbox" checked={field.inline} onChange={(event) => updateField(field.id, { inline: event.target.checked })} />
                inline
              </label>
              <button type="button" className="icon-button" onClick={() => update({ fields: embed.fields.filter((item) => item.id !== field.id) })} aria-label="Remover campo">
                <Trash2 size={15} />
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
