import { MessageText } from './MessageText'
import type { Outgoing } from './useOutbox'

interface Props {
  item: Outgoing
  onRetry: () => void
  onDiscard: () => void
}

/** A message that is still being sent, or that failed. */
export function OutgoingItem({ item, onRetry, onDiscard }: Props) {
  return (
    <li className="mt-1 flex flex-col items-end gap-1 px-1">
      {item.files.map((file, i) => (
        <span
          key={i}
          className="max-w-[85%] truncate rounded-xl border bg-card px-3 py-2 text-sm"
        >
          {file.name}
        </span>
      ))}
      {item.body && (
        <div className="max-w-[min(85%,36rem)] rounded-2xl bg-own px-3.5 py-2 opacity-70">
          <MessageText>{item.body}</MessageText>
        </div>
      )}
      {item.error ? (
        <span role="alert" className="flex flex-wrap justify-end gap-x-3 px-1 text-sm">
          <span className="text-destructive">Not sent. {item.error}</span>
          <button type="button" className="font-medium underline" onClick={onRetry}>
            Send again
          </button>
          <button type="button" className="font-medium underline" onClick={onDiscard}>
            Remove
          </button>
        </span>
      ) : (
        <span className="px-1 text-xs text-muted-foreground">Sending…</span>
      )}
    </li>
  )
}
