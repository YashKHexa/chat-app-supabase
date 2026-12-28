import { Badge } from '@/components/ui/badge'

export function UnreadBadge({ count, muted }: { count: number; muted: boolean }) {
  if (!count) return null
  return (
    <Badge variant={muted ? 'secondary' : 'default'} className="min-w-5 px-1.5 tabular-nums">
      {count > 99 ? '99+' : count}
      <span className="sr-only"> unread</span>
    </Badge>
  )
}
