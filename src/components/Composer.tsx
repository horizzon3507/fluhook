import { useT } from '../lib/i18n'
import type { MessageDraft } from '../lib/types'
import { newId } from '../lib/types'
import { EmbedEditor } from './EmbedEditor'
import { Button, Field, TextArea } from './ui'

const MAX_EMBEDS = 10

export function Composer({
  draft,
  onChange,
}: {
  draft: MessageDraft
  onChange: (draft: MessageDraft) => void
}) {
  const t = useT()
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
        label={t('field.content')}
        suffix={t('field.markdownSupported')}
      >
        <TextArea
          rows={4}
          value={draft.content}
          onChange={(e) => set({ content: e.target.value })}
          placeholder={t('field.contentPlaceholder')}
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
          {t('embeds.add')}
        </Button>
      ) : (
        <p className="text-[var(--text-micro)] text-[var(--color-text-faint)]">
          {t('embeds.max', { n: MAX_EMBEDS })}
        </p>
      )}
    </div>
  )
}
