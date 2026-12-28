import { MessageCircleOff } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { LoadError } from '@/components/LoadError'
import { Button } from '@/components/ui/button'
import { useConversations } from '@/features/conversations/queries'
import { Thread } from './Thread'
import { ThreadSkeleton } from './ThreadSkeleton'

export function ConversationPage() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const { data: conversations, isFetching, refetch } = useConversations()
  const conversation = conversations?.find((c) => c.id === conversationId)

  if (conversation) return <Thread key={conversation.id} conversation={conversation} />
  // A chat that was just created appears after the next refresh.
  if (isFetching) return <ThreadSkeleton />
  return (
    <div className="flex h-full items-center justify-center">
      {conversations ? (
        <EmptyState
          icon={MessageCircleOff}
          title="This chat does not exist"
          description="It may have been deleted, or you are not part of it."
        >
          <Button variant="outline" onClick={() => void navigate('/')}>
            Back to chats
          </Button>
        </EmptyState>
      ) : (
        <LoadError title="This chat could not be loaded" onRetry={() => void refetch()} />
      )}
    </div>
  )
}
