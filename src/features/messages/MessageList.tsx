import { MessagesSquare } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { EmptyState } from '@/components/EmptyState'
import { LoadError } from '@/components/LoadError'
import { MessageScrollerProvider } from '@/components/ui/message-scroller'
import type { Conversation, PersonSummary } from '@/lib/types'
import { MessageLog } from './MessageLog'
import { oldestFirst, useMessages } from './queries'
import { ThreadSkeleton } from './ThreadSkeleton'

interface Props {
  conversation: Conversation
  people: Map<string, PersonSummary>
  outgoingCount: number
  /** Messages that are still being sent. */
  children: ReactNode
}

export function MessageList({ conversation, people, outgoingCount, children }: Props) {
  const query = useMessages(conversation.id)
  const messages = useMemo(() => oldestFirst(query.data), [query.data])

  if (query.isPending) return <ThreadSkeleton />
  if (!query.data) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadError title="Messages could not be loaded" onRetry={() => void query.refetch()} />
      </div>
    )
  }
  if (!messages.length && !outgoingCount) {
    return (
      <div className="flex h-full">
        <EmptyState
          icon={MessagesSquare}
          title="No messages yet"
          description="Write the first one below."
        />
      </div>
    )
  }
  return (
    <MessageScrollerProvider autoScroll defaultScrollPosition="end">
      <MessageLog
        conversation={conversation}
        people={people}
        messages={messages}
        query={query}
        outgoingCount={outgoingCount}
      >
        {children}
      </MessageLog>
    </MessageScrollerProvider>
  )
}
