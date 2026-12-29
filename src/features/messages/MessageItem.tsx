import { cn } from 'cn'
import { useState } from 'react'
import { Marker, MarkerContent } from '@/components/ui/marker'
import {
  Message as MessageRow,
  MessageAvatar,
  MessageContent,
  MessageHeader,
} from '@/components/ui/message'
import { MessageScrollerItem } from '@/components/ui/message-scroller'
import { UserAvatar } from '@/components/UserAvatar'
import type { Message, PersonSummary } from '@/lib/types'
import { AttachmentView } from './attachments/AttachmentView'
import { EditMessageForm } from './EditMessageForm'
import { MessageBubble } from './MessageBubble'
import { MessageMenu } from './MessageMenu'
import { MessageMeta } from './MessageMeta'
import type { Receipt } from './receipt'

interface Props {
  message: Message
  sender: PersonSummary | undefined
  mine: boolean
  receipt: Receipt
  /** Names and pictures are only useful in groups. */
  showSender: boolean
  /** Set on the first message of a day. */
  day?: string
  /** The first and last of several messages in a row from the same person. */
  first: boolean
  last: boolean
}

export function MessageItem({
  message,
  sender,
  mine,
  receipt,
  showSender,
  day,
  first,
  last,
}: Props) {
  const [editing, setEditing] = useState(false)
  // Your own messages already popped in while they were being sent.
  const [pop] = useState(() => !mine && Date.now() - Date.parse(message.created_at) < 3000)
  const name = sender?.display_name ?? 'Deleted user'
  const withSender = showSender && !mine
  const deleted = !!message.deleted_at
  const edited = !!message.edited_at && !deleted

  return (
    <MessageScrollerItem messageId={message.id} className={first ? 'pt-3' : 'pt-0.5'}>
      {day && (
        <Marker className="justify-center pt-1 pb-4">
          <MarkerContent className="rounded-full bg-card/80 px-3 py-1 text-xs font-medium shadow-xs">
            {day}
          </MarkerContent>
        </Marker>
      )}
      <MessageRow align={mine ? 'end' : 'start'}>
        {withSender && (
          <MessageAvatar className="bg-transparent">
            {last && (
              <UserAvatar hue={sender?.hue} name={name} path={sender?.avatar_path} size="sm" />
            )}
          </MessageAvatar>
        )}
        <MessageContent
          className={cn('w-auto max-w-[min(85%,36rem)] gap-1', mine ? 'items-end' : 'items-start')}
        >
          <MessageHeader className={cn(!(withSender && first) && 'sr-only')}>
            {mine ? 'You' : name}
          </MessageHeader>
          {(!editing || message.attachments.length > 0) && (
            <MessageBubble
              // While the text is being edited, the files stay where they are.
              text={editing ? '' : message.body}
              files={message.attachments.map((attachment) => (
                <AttachmentView key={attachment.path} attachment={attachment} />
              ))}
              deleted={deleted}
              mine={mine}
              first={first}
              last={last}
              meta={
                (last || edited) && (
                  <MessageMeta
                    time={message.created_at}
                    edited={edited}
                    receipt={mine && !deleted ? receipt : undefined}
                  />
                )
              }
              pop={pop}
            />
          )}
          {editing && <EditMessageForm message={message} onDone={() => setEditing(false)} />}
        </MessageContent>
        {mine && !deleted && !editing && (
          <MessageMenu message={message} onEdit={() => setEditing(true)} />
        )}
      </MessageRow>
    </MessageScrollerItem>
  )
}
