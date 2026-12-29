import { cn } from 'cn'

/** The tail from the Konvo logo. Overlaps the bubble's border by one pixel to join it. */
export function BubbleTail({ mine }: { mine: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 9 16"
      className={cn(
        'pointer-events-none absolute bottom-0 h-4 w-2.25',
        mine ? '-right-2 -scale-x-100 text-primary' : '-left-2 text-card',
      )}
    >
      <path fill="currentColor" d="M9 0H8.5C8.5 7 6 12 .5 15.5H9Z" />
      <path
        fill="none"
        strokeLinejoin="round"
        className={mine ? 'stroke-primary' : 'stroke-border'}
        d="M8.5 0C8.5 7 6 12 .5 15.5H9"
      />
    </svg>
  )
}
