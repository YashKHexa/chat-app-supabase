import { Button } from '../../components/Button'
import type { Conversation } from '../../lib/types'
import { ConversationRow } from './ConversationRow'

interface Props {
  conversations: Conversation[]
  onStart: () => void
}

export function ConversationList({ conversations, onStart }: Props) {
  if (!conversations.length) {
    return (
      <div className="grid justify-items-start gap-3 p-4">
        <p className="text-muted-foreground">No chats yet. Find someone by name or username.</p>
        <Button onClick={onStart}>Start a chat</Button>
      </div>
    )
  }
  return (
    <ul className="px-2">
      {conversations.map((conversation) => (
        <li key={conversation.id}>
          <ConversationRow conversation={conversation} />
        </li>
      ))}
    </ul>
  )
}
