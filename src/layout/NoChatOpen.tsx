import { MessagesSquare } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'

export function NoChatOpen() {
  return (
    <div className="flex h-full">
      <EmptyState
        icon={MessagesSquare}
        title="No chat open"
        description="Pick a chat from the list to read it here."
      />
    </div>
  )
}
