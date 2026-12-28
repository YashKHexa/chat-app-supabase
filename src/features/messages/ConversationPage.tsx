import { useNavigate, useParams } from 'react-router'
import { Button } from '../../components/Button'
import { Spinner } from '../../components/Spinner'
import { useConversations } from '../conversations/queries'
import { Thread } from './Thread'

export function ConversationPage() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const { data: conversations, isFetching } = useConversations()
  const conversation = conversations?.find((c) => c.id === conversationId)

  if (conversation) return <Thread key={conversation.id} conversation={conversation} />
  // A chat that was just created appears after the next refresh.
  if (isFetching) return <Spinner label="Loading chat" />
  return (
    <div className="grid h-full place-content-center justify-items-center gap-4 p-6 text-center">
      <p>This chat does not exist, or you are not part of it.</p>
      <Button variant="secondary" onClick={() => void navigate('/')}>
        Back to chats
      </Button>
    </div>
  )
}
