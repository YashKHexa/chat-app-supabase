import type { ButtonHTMLAttributes } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  small?: boolean
}

export function IconButton({ label, small = false, className = '', ...props }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-sunken hover:text-ink disabled:opacity-50 ${small ? 'size-9' : 'size-11'} ${className}`}
      {...props}
    />
  )
}
