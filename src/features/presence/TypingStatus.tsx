import { Marker, MarkerContent } from '@/components/ui/marker'

function describe(names: string[]) {
  if (names.length === 1) return `${names[0]} is typing…`
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing…`
  return 'Several people are typing…'
}

/** Keeps its height when empty, so the messages above do not move. */
export function TypingStatus({ names }: { names: string[] }) {
  return (
    <div aria-live="polite" className="mx-auto h-6 w-full max-w-4xl px-4">
      {names.length > 0 && (
        <Marker>
          <MarkerContent className="shimmer truncate">{describe(names)}</MarkerContent>
        </Marker>
      )}
    </div>
  )
}
