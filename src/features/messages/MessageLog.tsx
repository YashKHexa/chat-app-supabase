import { useEffect, type ReactNode } from 'react'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerViewport,
  useMessageScroller,
} from '@/components/ui/message-scroller'
import { Spinner } from '@/components/ui/spinner'
import { useMe } from '@/features/auth/session'
import { formatDay } from '@/lib/format'
import type { Conversation, Member, Message } from '@/lib/types'
import { MessageItem } from './MessageItem'
import { isSameBurst, type useMessages } from './queries'
import { receiptOf } from './receipt'
import { useJumpToMessage } from './useJumpToMessage'
import { useLoadOlder } from './useLoadOlder'
import { useMarkRead } from './useMarkRead'

interface Props {
  conversation: Conversation
  people: Map<string, Member>
  messages: Message[]
  query: ReturnType<typeof useMessages>
  outgoingCount: number
  children: ReactNode
}

export function MessageLog(props: Props) {
  const { conversation, people, messages, query, outgoingCount, children } = props
  const me = useMe()
  const { scrollToEnd } = useMessageScroller()
  const top = useLoadOlder(query)
  useJumpToMessage(messages, query)
  useMarkRead(conversation, messages.at(-1))

  // Your own new message should always come into view.
  useEffect(() => {
    if (outgoingCount) scrollToEnd({ behavior: 'auto' })
  }, [outgoingCount, scrollToEnd])

  return (
    <MessageScroller>
      <MessageScrollerViewport>
        <div ref={top} />
        <MessageScrollerContent
          aria-label="Messages"
          className="mx-auto w-full max-w-4xl gap-0 px-3 py-4"
        >
          {messages.map((message, i) => {
            const previous = messages[i - 1]
            const next = messages[i + 1]
            const day = formatDay(message.created_at)
            const newDay = !previous || formatDay(previous.created_at) !== day
            return (
              <MessageItem
                key={message.id}
                message={message}
                sender={people.get(message.sender_id ?? '')?.profile}
                mine={message.sender_id === me.id}
                receipt={receiptOf(message, people)}
                showSender={conversation.type === 'group'}
                day={newDay ? day : undefined}
                first={newDay || !isSameBurst(previous, message)}
                last={!next || !isSameBurst(message, next)}
              />
            )
          })}
          {children}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      {query.isFetchingNextPage && (
        <Spinner
          aria-label="Loading older messages"
          className="absolute inset-x-0 top-3 mx-auto size-5 text-muted-foreground"
        />
      )}
      <MessageScrollerButton size="icon" />
    </MessageScroller>
  )
}
