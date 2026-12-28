import type { Message } from '../../lib/types'
import { useDeleteMessage } from './actions'

export function DeletePrompt({ message, onDone }: { message: Message; onDone: () => void }) {
  const remove = useDeleteMessage(message)
  return (
    <span className="flex items-center gap-4 rounded-xl bg-muted px-3 py-2 text-sm">
      Delete for everyone?
      <button
        type="button"
        className="font-medium text-destructive"
        disabled={remove.isPending}
        onClick={() => remove.mutate(undefined, { onSettled: onDone })}
      >
        Delete
      </button>
      <button type="button" className="font-medium" onClick={onDone}>
        Keep
      </button>
    </span>
  )
}
