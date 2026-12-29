import { cn } from 'cn'
import { useState } from 'react'
import { Marker, MarkerContent } from '@/components/ui/marker'
import {
  Message as MessageRow,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from '@/components/ui/message'
import { MessageScrollerItem } from '@/components/ui/message-scroller'
import { UserAvatar } from '@/components/UserAvatar'
import { formatTime } from '@/lib/format'
import type { Message, PersonSummary } from '@/lib/types'
import { AttachmentView } from './attachments/AttachmentView'
import { EditMessageForm } from './EditMessageForm'
import { MessageBubble } from './MessageBubble'
import { MessageMenu } from './MessageMenu'
import type { Receipt } from './receipt'
import { ReceiptIcon } from './ReceiptIcon'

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
  const name = sender?.display_name ?? 'Deleted user'
  const withSender = showSender && !mine
  const edited = !!message.edited_at && !message.deleted_at

  return (
    <MessageScrollerItem messageId={message.id} className={first ? 'pt-3' : 'pt-0.5'}>
      {day && (
        <Marker variant="separator" className="pt-2 pb-4">
          <MarkerContent>{day}</MarkerContent>
        </Marker>
      )}
      <MessageRow align={mine ? 'end' : 'start'}>
        {withSender && (
          <MessageAvatar className="bg-transparent group-has-data-[slot=message-footer]/message:-translate-y-5">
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
          {message.attachments.map((attachment) => (
            <AttachmentView key={attachment.path} attachment={attachment} />
          ))}
          {editing ? (
            <EditMessageForm message={message} onDone={() => setEditing(false)} />
          ) : (
            <MessageBubble message={message} mine={mine} first={first} last={last} />
          )}
          {(last || edited) && (
            <MessageFooter className="font-normal tabular-nums">
              <time dateTime={message.created_at}>{formatTime(message.created_at)}</time>
              {edited && <span>&nbsp;· Edited</span>}
              {mine && !message.deleted_at && <ReceiptIcon receipt={receipt} />}
            </MessageFooter>
          )}
        </MessageContent>
        {mine && !message.deleted_at && !editing && (
          <MessageMenu message={message} onEdit={() => setEditing(true)} />
        )}
      </MessageRow>
    </MessageScrollerItem>
  )
}
