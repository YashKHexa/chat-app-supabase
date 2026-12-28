import type { ComponentProps } from 'react'
import { Button } from './ui/button'
import { Spinner } from './ui/spinner'

interface Props extends ComponentProps<typeof Button> {
  busy: boolean
}

export function BusyButton({ busy, disabled, children, ...props }: Props) {
  return (
    <Button disabled={disabled || busy} aria-busy={busy} {...props}>
      {busy && <Spinner data-icon="inline-start" aria-hidden />}
      {children}
    </Button>
  )
}
