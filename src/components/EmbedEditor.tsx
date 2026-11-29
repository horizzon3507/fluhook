import type { EmbedDraft, EmbedField } from '../lib/types'
import { Button, Field, Input, TextArea } from './ui'

function hexToInt(hex: string): number | undefined {
  const clean = hex.replace('#', '').trim()
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return undefined
  return parseInt(clean, 16)
}

function intToHexString(color?: number): string {
  if (color === undefined) return ''
  return `#${color.toString(16).padStart(6, '0')}`
}

export function EmbedEditor({
  embed,
  index,
  onChange,
  onRemove,
}: {
  embed: EmbedDraft
  index: number
  onChange: (embed: EmbedDraft) => void
  onRemove: () => void
}) {
  const set = (patch: Partial<EmbedDraft>) => onChange({ ...embed, ...patch })
  const setAuthor = (patch: Partial<NonNullable<EmbedDraft['author']>>) =>
    set({
      author: { name: '', ...embed.author, ...patch },
    })
  const setFooter = (patch: Partial<NonNullable<EmbedDraft['footer']>>) =>
    set({
      footer: { text: '', ...embed.footer, ...patch },
    })
  const setField = (i: number, patch: Partial<EmbedField>) => {
    const fields = [...(embed.fields ?? [])]
    fields[i] = { ...fields[i], ...patch }
    set({ fields })
  }
  const addField = () =>
    set({ fields: [...(embed.fields ?? []), { name: '', value: '' }] })
  const removeField = (i: number) =>
    set({ fields: (embed.fields ?? []).filter((_, j) => j !== i) })

  const colorHex = intToHexString(embed.color)

  return (
    <div className="ledge-card-2 flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <span className="text-[var(--text-micro)] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
          Embed {index + 1}
        </span>
        <Button variant="danger" className="px-2.5 py-1 text-xs" onClick={onRemove}>
          Remove
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <Field label="Title">
          <Input
            value={embed.title ?? ''}
            onChange={(e) => set({ title: e.target.value })}
            placeholder="Embed title"
          />
        </Field>
        <Field label="Colour">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={colorHex || '#4641d9'}
              onChange={(e) => set({ color: hexToInt(e.target.value) })}
              className="h-9 w-12 cursor-pointer rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] p-1"
            />
            {embed.color !== undefined ? (
              <button
                type="button"
                onClick={() => set({ color: undefined })}
                className="text-xs text-[var(--color-text-faint)] hover:text-[var(--color-text-muted)]"
              >
                clear
              </button>
            ) : null}
          </div>
        </Field>
      </div>

      <Field label="Title URL">
        <Input
          value={embed.url ?? ''}
          onChange={(e) => set({ url: e.target.value })}
          placeholder="https://…"
        />
      </Field>

      <Field label="Description" hint="Markdown supported">
        <TextArea
          rows={3}
          value={embed.description ?? ''}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="Embed body text…"
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Author name">
          <Input
            value={embed.author?.name ?? ''}
            onChange={(e) => setAuthor({ name: e.target.value })}
          />
        </Field>
        <Field label="Author URL">
          <Input
            value={embed.author?.url ?? ''}
            onChange={(e) => setAuthor({ url: e.target.value })}
            placeholder="https://…"
          />
        </Field>
        <Field label="Author icon URL">
          <Input
            value={embed.author?.icon_url ?? ''}
            onChange={(e) => setAuthor({ icon_url: e.target.value })}
            placeholder="https://…"
          />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Large image URL">
          <Input
            value={embed.image?.url ?? ''}
            onChange={(e) =>
              set({ image: { url: e.target.value } })
            }
            placeholder="https://…"
          />
        </Field>
        <Field label="Thumbnail URL">
          <Input
            value={embed.thumbnail?.url ?? ''}
            onChange={(e) => set({ thumbnail: { url: e.target.value } })}
            placeholder="https://…"
          />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Footer text">
          <Input
            value={embed.footer?.text ?? ''}
            onChange={(e) => setFooter({ text: e.target.value })}
          />
        </Field>
        <Field label="Footer icon URL">
          <Input
            value={embed.footer?.icon_url ?? ''}
            onChange={(e) => setFooter({ icon_url: e.target.value })}
            placeholder="https://…"
          />
        </Field>
      </div>

      <Field label="Timestamp" hint="ISO date, shown next to the footer">
        <Input
          type="datetime-local"
          value={embed.timestamp ? embed.timestamp.slice(0, 16) : ''}
          onChange={(e) =>
            set({
              timestamp: e.target.value
                ? new Date(e.target.value).toISOString()
                : undefined,
            })
          }
        />
      </Field>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[var(--text-micro)] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            Fields
          </span>
          <Button
            variant="quiet"
            className="px-2.5 py-1 text-xs"
            onClick={addField}
          >
            Add field
          </Button>
        </div>
        {(embed.fields ?? []).map((f, i) => (
          <div key={i} className="mb-2 flex items-start gap-2">
            <Input
              value={f.name}
              onChange={(e) => setField(i, { name: e.target.value })}
              placeholder="Name"
              className="flex-1"
            />
            <Input
              value={f.value}
              onChange={(e) => setField(i, { value: e.target.value })}
              placeholder="Value"
              className="flex-[2]"
            />
            <label className="flex h-9 items-center gap-1 text-xs text-[var(--color-text-muted)]">
              <input
                type="checkbox"
                checked={!!f.inline}
                onChange={(e) => setField(i, { inline: e.target.checked })}
                className="accent-[#4641d9]"
              />
              inline
            </label>
            <button
              type="button"
              onClick={() => removeField(i)}
              className="flex h-9 items-center text-[var(--color-text-faint)] hover:text-[var(--color-danger-text)]"
              aria-label="Remove field"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
