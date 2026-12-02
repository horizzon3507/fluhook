import { useEffect, useRef, useState } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { useClickOutside } from '../lib/useClickOutside'
import { TextInput } from './Field'

interface DateTimePickerProps {
  value: string
  onChange: (value: string) => void
}

const pad = (value: number) => String(value).padStart(2, '0')
const toInputValue = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
const parseDate = (value: string) => {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(date.getTime()) ? date : null
}
const monthNames = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
const dayNames = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export function DateTimePicker({ value, onChange }: DateTimePickerProps) {
  const selected = parseDate(value)
  const [open, setOpen] = useState(false)
  const [placement, setPlacement] = useState<'up' | 'down'>('down')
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

  const toggle = () => {
    if (!open && root.current) {
      const rect = root.current.getBoundingClientRect()
      setPlacement(window.innerHeight - rect.bottom < 340 ? 'up' : 'down')
    }
    setOpen((current) => !current)
  }

  return (
    <div className="date-picker" ref={root}>
      <div className="date-picker-control">
        <button type="button" className="date-picker-trigger" onClick={toggle} aria-expanded={open}>
          <Calendar size={15} />
          <span>{selected ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }).format(selected) : 'escolher data'}</span>
        </button>
        {selected ? (
          <button type="button" className="icon-button date-clear" onClick={() => onChange('')} aria-label="Remover data">
            <Trash2 size={15} />
          </button>
        ) : null}
      </div>
      {open ? (
        <div className={placement === 'up' ? 'date-popover up' : 'date-popover'}>
          <div className="date-popover-header">
            <button type="button" className="icon-button" onClick={() => moveMonth(-1)} aria-label="Mês anterior"><ChevronLeft size={15} /></button>
            <strong>{monthNames.format(viewDate)}</strong>
            <button type="button" className="icon-button" onClick={() => moveMonth(1)} aria-label="Próximo mês"><ChevronRight size={15} /></button>
          </div>
          <div className="date-weekdays">
            {dayNames.map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="date-grid">
            {cells.map((day, index) => day ? (
              <button
                type="button"
                key={`${viewDate.getMonth()}-${day}`}
                className={selected && selected.getDate() === day && selected.getMonth() === viewDate.getMonth() && selected.getFullYear() === viewDate.getFullYear() ? 'date-day selected' : 'date-day'}
                onClick={() => emit(new Date(viewDate.getFullYear(), viewDate.getMonth(), day))}
              >
                {day}
              </button>
            ) : <span key={`empty-${index}`} />)}
          </div>
          <div className="date-time-row">
            <span>hora</span>
            <TextInput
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
