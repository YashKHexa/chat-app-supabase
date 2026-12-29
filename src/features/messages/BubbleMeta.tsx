import { cn } from 'cn'
import type { ReactNode } from 'react'

/** Sits after the last word if there is room, and on its own line if not. */
export function BubbleMeta({ mine, children }: { mine: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        'float-right mt-2 -mr-1 ml-3 not-italic',
        mine ? 'text-primary-foreground/75' : 'text-muted-foreground',
      )}
    >
      {children}
    </span>
  )
}
