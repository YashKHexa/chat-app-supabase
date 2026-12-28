import { MessageCirclePlus } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { Button } from '@/components/ui/button'
import type { Conversation } from '@/lib/types'
import { ConversationRow } from './ConversationRow'

interface Props {
  conversations: Conversation[]
  onStart: () => void
}

export function ConversationList({ conversations, onStart }: Props) {
  if (!conversations.length) {
    return (
      <EmptyState
        icon={MessageCirclePlus}
        title="No chats yet"
        description="Find someone by name or username and say hello."
      >
        <Button onClick={onStart}>Start a chat</Button>
      </EmptyState>
    )
  }
  return (
    <ul className="flex flex-col gap-0.5">
      {conversations.map((conversation) => (
        <li key={conversation.id}>
          <ConversationRow conversation={conversation} />
        </li>
      ))}
    </ul>
  )
}
