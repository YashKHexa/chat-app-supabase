import { Fragment, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { LoadError } from '../../components/LoadError'
import { Spinner } from '../../components/Spinner'
import { formatDay } from '../../lib/format'
import type { Conversation, PersonSummary } from '../../lib/types'
import { useMe } from '../auth/session'
import { MessageItem } from './MessageItem'
import { isSameBurst, oldestFirst, useMessages } from './queries'
import { useJumpToMessage } from './useJumpToMessage'
import { useLoadOlder } from './useLoadOlder'
import { useMarkRead } from './useMarkRead'

interface Props {
  conversation: Conversation
  people: Map<string, PersonSummary>
  outgoingCount: number
  /** Messages that are still being sent. */
  children: ReactNode
}

export function MessageList({ conversation, people, outgoingCount, children }: Props) {
  const me = useMe()
  const scroller = useRef<HTMLDivElement>(null)
  const query = useMessages(conversation.id)
  const messages = useMemo(() => oldestFirst(query.data), [query.data])
  const top = useLoadOlder(query)
  useJumpToMessage(messages, query)
  useMarkRead(conversation, messages.at(-1))

  // Your own new message should always come into view.
  useEffect(() => {
    if (outgoingCount) scroller.current?.scrollTo({ top: 0 })
  }, [outgoingCount])

  return (
    // column-reverse starts at the bottom and stays there as messages arrive.
    <div
      ref={scroller}
      data-scroller
      className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto"
    >
      <div className="mx-auto w-full max-w-4xl px-3 pt-4 pb-2">
        <div ref={top} />
        {(query.isPending || query.isFetchingNextPage) && <Spinner label="Loading messages" />}
        {query.isError && (
          <LoadError onRetry={() => void query.refetch()}>Messages could not be loaded.</LoadError>
        )}
        {query.isSuccess && !messages.length && !outgoingCount && (
          <p className="p-8 text-center text-muted-foreground">No messages yet. Say hello.</p>
        )}
        <ol aria-label="Messages">
          {messages.map((message, i) => {
            const previous = messages[i - 1]
            const next = messages[i + 1]
            const day = formatDay(message.created_at)
            const newDay = !previous || formatDay(previous.created_at) !== day
            return (
              <Fragment key={message.id}>
                {newDay && (
                  <li className="pt-6 pb-1 text-center text-sm font-medium text-muted-foreground">{day}</li>
                )}
                <MessageItem
                  message={message}
                  sender={people.get(message.sender_id ?? '')}
                  mine={message.sender_id === me.id}
                  showSender={conversation.type === 'group'}
                  first={newDay || previous.sender_id !== message.sender_id}
                  showTime={!next || !isSameBurst(message, next)}
                />
              </Fragment>
            )
          })}
          {children}
        </ol>
      </div>
    </div>
  )
}
