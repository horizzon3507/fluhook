import type { MessageDraft } from '../lib/types'
import { newId } from '../lib/types'
import { EmbedEditor } from './EmbedEditor'
import { Button, Field, Input, TextArea } from './ui'

const MAX_EMBEDS = 10

export function Composer({
  draft,
  onChange,
}: {
  draft: MessageDraft
  onChange: (draft: MessageDraft) => void
}) {
  const set = (patch: Partial<MessageDraft>) => onChange({ ...draft, ...patch })

  const setEmbed = (i: number, embed: MessageDraft['embeds'][number]) => {
    const embeds = [...draft.embeds]
    embeds[i] = embed
    set({ embeds })
  }

  const addEmbed = () =>
    set({ embeds: [...draft.embeds, { id: newId() }] })

  const removeEmbed = (i: number) =>
    set({ embeds: draft.embeds.filter((_, j) => j !== i) })

  return (
    <div className="flex flex-col gap-5">
      <Field
        label="Message content"
        hint="Markdown supported — **bold**, *italic*, __underline__, ~~strike~~, ||spoiler||, `code`, ```blocks```, > quotes, -# subtext"
      >
        <TextArea
          rows={4}
          value={draft.content}
          onChange={(e) => set({ content: e.target.value })}
          placeholder="Write your message…"
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Webhook name override" hint="Defaults to the webhook's own name">
          <Input
            value={draft.username}
            onChange={(e) => set({ username: e.target.value })}
            placeholder="Captain Hook"
          />
        </Field>
        <Field label="Avatar URL override">
          <Input
            value={draft.avatarUrl}
            onChange={(e) => set({ avatarUrl: e.target.value })}
            placeholder="https://…"
          />
        </Field>
      </div>

      <div className="flex flex-col gap-4">
        {draft.embeds.map((embed, i) => (
          <EmbedEditor
            key={embed.id}
            embed={embed}
            index={i}
            onChange={(e) => setEmbed(i, e)}
            onRemove={() => removeEmbed(i)}
          />
        ))}
      </div>

      {draft.embeds.length < MAX_EMBEDS ? (
        <Button variant="tile" className="self-start" onClick={addEmbed}>
          + Add embed
        </Button>
      ) : (
        <p className="text-[var(--text-micro)] text-[var(--color-text-faint)]">
          Maximum of {MAX_EMBEDS} embeds per message.
        </p>
      )}
    </div>
  )
}
