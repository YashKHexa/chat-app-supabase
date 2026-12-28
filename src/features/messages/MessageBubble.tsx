import type { Message } from '../../lib/types'
import { MessageText } from './MessageText'

export function MessageBubble({ message, mine }: { message: Message; mine: boolean }) {
  const deleted = !!message.deleted_at
  if (!deleted && !message.body) return null
  return (
    <div
      className={`max-w-full rounded-2xl px-3.5 py-2 ${mine ? 'bg-own' : 'bg-card'} ${deleted ? 'text-muted-foreground italic' : ''}`}
    >
      <MessageText>{deleted ? 'Message deleted' : message.body}</MessageText>
    </div>
  )
}
