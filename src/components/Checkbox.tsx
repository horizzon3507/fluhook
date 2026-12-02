import { IconCheck } from '@tabler/icons-react'
import type { InputHTMLAttributes, ReactNode } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children: ReactNode
}

export function Checkbox({ children, ...props }: CheckboxProps) {
  return (
    <label className="check-line custom-check">
      <input {...props} type="checkbox" />
      <span className="check-box" aria-hidden="true"><IconCheck size={13} stroke={3} /></span>
      <span>{children}</span>
    </label>
  )
}
