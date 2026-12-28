import type { ComponentProps } from 'react'
import { Button } from './ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip'

interface Props extends ComponentProps<typeof Button> {
  label: string
}

/** A button with only an icon. The label is read out, and shown on hover. */
export function IconButton({ label, variant = 'ghost', size = 'icon', ...props }: Props) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button aria-label={label} variant={variant} size={size} {...props} />}
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
