function describe(names: string[]) {
  if (names.length === 0) return ''
  if (names.length === 1) return `${names[0]} is typing…`
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing…`
  return 'Several people are typing…'
}

export function TypingStatus({ names }: { names: string[] }) {
  return (
    <p aria-live="polite" className="h-6 truncate px-4 text-sm text-muted-foreground">
      {describe(names)}
    </p>
  )
}
