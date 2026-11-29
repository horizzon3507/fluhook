import type { MessageDraft } from '../lib/types'
import { newId } from '../lib/types'
import { EmbedEditor } from './EmbedEditor'
import { Button, Field, TextArea } from './ui'

const MD_TOKENS = [
  '**bold**',
  '*italic*',
  '__underline__',
  '~~strike~~',
  '||spoiler||',
  '`code`',
  '```block```',
  '> quote',
  '-# subtext',
]

export function MarkdownHint() {
  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
      <span className="text-[var(--text-micro)] text-[var(--color-text-faint)]">
        Markdown supported
      </span>
      {MD_TOKENS.map((t) => (
        <code
          key={t}
          className="rounded-[var(--radius-xs)] bg-[var(--color-surface-2)] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[var(--color-text-muted)]"
        >
          {t}
        </code>
      ))}
    </span>
  )
}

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
      <Field label="Message content" hint={<MarkdownHint />}>
        <TextArea
          rows={4}
          value={draft.content}
          onChange={(e) => set({ content: e.target.value })}
          placeholder="Write your message…"
        />
      </Field>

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
