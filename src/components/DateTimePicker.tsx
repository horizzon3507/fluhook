import { parseTimestamp } from '../lib/parseTimestamp'
import { useEffect, useRef, useState } from 'react'
import { IconCalendar, IconChevronLeft, IconChevronRight, IconTrash } from '../DuoIcons'
import { useClickOutside } from '../lib/useClickOutside'
import { TextInput } from './Field'

interface DateTimePickerProps {
  value: string
  onChange: (value: string) => void
}

const pad = (value: number) => String(value).padStart(2, '0')
const toInputValue = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
const monthNames = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
const dayNames = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export function DateTimePicker({ value, onChange }: DateTimePickerProps) {
  const selected = parseTimestamp(value)
  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState(() => selected ?? new Date())
  const [time, setTime] = useState(selected ? `${pad(selected.getHours())}:${pad(selected.getMinutes())}` : '12:00')
  const root = useRef<HTMLDivElement>(null)
  useClickOutside(root, open, () => setOpen(false))

  useEffect(() => {
    if (!selected) return
    setViewDate(selected)
    setTime(`${pad(selected.getHours())}:${pad(selected.getMinutes())}`)
  }, [value])

  const emit = (date: Date, nextTime = time) => {
    const [hours = 12, minutes = 0] = nextTime.split(':').map(Number)
    const next = new Date(date)
    next.setHours(hours, minutes, 0, 0)
    onChange(toInputValue(next))
  }

  const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1)
  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate()
  const cells = [...Array(firstDay.getDay()).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)]

  const moveMonth = (delta: number) => {
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1))
  }

  const toggle = () => setOpen((current) => !current)

  return (
    <div className="date-picker" ref={root}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          event.preventDefault()
          setOpen(false)
          event.currentTarget.querySelector('button')?.focus()
        }
      }}>
      <div className="date-picker-control">
        <button type="button" className="date-picker-trigger" onClick={toggle} aria-haspopup="dialog" aria-expanded={open}>
          <IconCalendar size={17} />
          <span>{selected ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }).format(selected) : value ? 'Data inválida' : 'Escolher data'}</span>
        </button>
        {value ? (
          <button type="button" className="icon-button date-clear" onClick={() => onChange('')} aria-label="Remover data">
            <IconTrash size={17} />
          </button>
        ) : null}
      </div>
      {open ? (
        <div role="dialog" aria-label="Data e hora" className="date-popover">
          <div className="date-popover-header">
            <button type="button" className="icon-button" onClick={() => moveMonth(-1)} aria-label="Mês anterior"><IconChevronLeft size={17} /></button>
            <strong aria-live="polite">{monthNames.format(viewDate)}</strong>
            <button type="button" className="icon-button" onClick={() => moveMonth(1)} aria-label="Próximo mês"><IconChevronRight size={17} /></button>
          </div>
          <div className="date-weekdays">
            {dayNames.map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="date-grid">
            {cells.map((day, index) => day ? (
              <button
                type="button"
                key={`${viewDate.getMonth()}-${day}`}
                className="date-day"
                aria-label={`${day} de ${monthNames.format(viewDate)}`}
                aria-pressed={!!selected && selected.getDate() === day && selected.getMonth() === viewDate.getMonth() && selected.getFullYear() === viewDate.getFullYear()}
                onClick={() => emit(new Date(viewDate.getFullYear(), viewDate.getMonth(), day))}
              >
                {day}
              </button>
            ) : <span key={`empty-${index}`} />)}
          </div>
          <div className="date-time-row">
            <span>Hora</span>
            <TextInput
              aria-label="Hora"
              value={time}
              onChange={(event) => {
                const nextTime = event.target.value
                setTime(nextTime)
                if (/^([01]\d|2[0-3]):[0-5]\d$/.test(nextTime) && selected) emit(selected, nextTime)
              }}
              placeholder="12:00"
              inputMode="numeric"
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}
