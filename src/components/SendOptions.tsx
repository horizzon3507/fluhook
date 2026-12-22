import { IconChevronRight } from '../DuoIcons'
import type { MessageState, MentionParse } from '../types'
import { Checkbox } from './Checkbox'
import { FieldShell, TextInput } from './Field'

const mentionOptions: Array<{ value: MentionParse; label: string }> = [
  { value: 'users', label: 'Usuários' },
  { value: 'roles', label: 'Cargos' },
  { value: 'everyone', label: '@everyone/@here' },
]

export function SendOptions({ message, update }: {
  message: MessageState
  update: (patch: Partial<MessageState>) => void
}) {
  return (
    <details className="panel message-options-panel sidebar-section-disclosure">
      <summary><IconChevronRight size={18} /> Opções de envio</summary>

      <div className="sidebar-option-group">
        <h3>Menções que notificam</h3>
        <div className="mentions-row" role="group" aria-label="Menções permitidas">
          {mentionOptions.map((option) => (
            <Checkbox
              key={option.value}
              checked={message.mentions.includes(option.value)}
              onChange={(event) => {
                update({
                  mentions: event.target.checked
                    ? [...message.mentions, option.value]
                    : message.mentions.filter((mention) => mention !== option.value),
                })
              }}
            >
              {option.label}
            </Checkbox>
          ))}
        </div>
      </div>

      <div className="sidebar-option-group">
        <h3>Resposta</h3>
        <Checkbox checked={message.wait} onChange={(event) => update({ wait: event.target.checked })}>
          Esperar a mensagem criada (`wait=true`)
        </Checkbox>
      </div>

      <details className="sidebar-option-group sidebar-disclosure">
        <summary><IconChevronRight size={18} /> Threads e fóruns</summary>
        <FieldShell label="ID da thread" hint="Envia dentro de uma thread existente.">
          <TextInput value={message.threadId} onChange={(event) => update({ threadId: event.target.value })} placeholder="1501…" inputMode="numeric" />
        </FieldShell>
        <FieldShell label="Nome de post de fórum" count={message.threadName.length} max={100} hint="Cria um post em canal de fórum/mídia.">
          <TextInput value={message.threadName} onChange={(event) => update({ threadName: event.target.value })} placeholder="Novo post" />
        </FieldShell>
        <FieldShell label="IDs das tags do fórum" hint="Separados por vírgula; até 5 tags para fóruns que exigem marcação.">
          <TextInput value={message.appliedTags} onChange={(event) => update({ appliedTags: event.target.value })} placeholder="1501…, 1502…" inputMode="numeric" />
        </FieldShell>
      </details>
    </details>
  )
}
