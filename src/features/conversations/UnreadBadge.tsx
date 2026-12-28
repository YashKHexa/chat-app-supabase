export function UnreadBadge({ count, muted }: { count: number; muted: boolean }) {
  if (!count) return null
  return (
    <span
      className={`min-w-5 rounded-full px-1.5 text-center text-xs leading-5 font-semibold ${muted ? 'bg-border text-muted-foreground' : 'bg-primary text-primary-foreground'}`}
    >
      {count > 99 ? '99+' : count}
      <span className="sr-only"> unread</span>
    </span>
  )
}
