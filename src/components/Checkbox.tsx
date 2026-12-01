import { Check } from 'lucide-react'
import type { InputHTMLAttributes, ReactNode } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children: ReactNode
}

export function Checkbox({ children, ...props }: CheckboxProps) {
  return (
    <label className="check-line custom-check">
      <input {...props} type="checkbox" />
      <span className="check-box" aria-hidden="true"><Check size={13} strokeWidth={3} /></span>
      <span>{children}</span>
    </label>
  )
}
