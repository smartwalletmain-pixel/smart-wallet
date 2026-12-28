import type { InputHTMLAttributes } from 'react'

export function TextField({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="field"><span>{label}</span><input required {...props} /></label>
}
