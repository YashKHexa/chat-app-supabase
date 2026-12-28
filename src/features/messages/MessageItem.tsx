import { useState } from 'react'
import { Avatar } from '../../components/Avatar'
import { formatTime } from '../../lib/format'
import type { Message, PersonSummary } from '../../lib/types'
import { AttachmentView } from './attachments/AttachmentView'
import { DeletePrompt } from './DeletePrompt'
import { EditMessageForm } from './EditMessageForm'
import { MessageActions } from './MessageActions'
import { MessageBubble } from './MessageBubble'

interface Props {
  message: Message
  sender: PersonSummary | undefined
  mine: boolean
  /** Names and pictures are only useful in groups. */
  showSender: boolean
  /** The first of several messages in a row from the same person. */
  first: boolean
  showTime: boolean
}

export function MessageItem({ message, sender, mine, showSender, first, showTime }: Props) {
  const [mode, setMode] = useState<'view' | 'edit' | 'delete'>('view')
  const name = sender?.display_name ?? 'Deleted user'
  const withSender = showSender && !mine
  const edited = !!message.edited_at && !message.deleted_at
  const done = () => setMode('view')

  return (
    <li
      id={`message-${message.id}`}
      className={`group flex gap-2 rounded-xl px-1 ${first ? 'mt-3' : 'mt-0.5'} ${mine ? 'flex-row-reverse' : ''}`}
    >
      {withSender && (
        <span className="w-8 shrink-0">
          {first && <Avatar name={name} path={sender?.avatar_path} size="sm" />}
        </span>
      )}
      <div
        className={`flex max-w-[min(85%,36rem)] min-w-0 flex-col gap-1 ${mine ? 'items-end' : 'items-start'}`}
      >
        <span className={withSender && first ? 'px-1 text-sm font-medium text-muted-foreground' : 'sr-only'}>
          {mine ? 'You' : name}
        </span>
        {message.attachments.map((attachment) => (
          <AttachmentView key={attachment.path} attachment={attachment} />
        ))}
        {mode === 'edit' ? (
          <EditMessageForm message={message} onDone={done} />
        ) : (
          <MessageBubble message={message} mine={mine} />
        )}
        {(showTime || edited) && (
          <span className="px-1 text-xs text-muted-foreground">
            <time dateTime={message.created_at}>{formatTime(message.created_at)}</time>
            {edited && ' · Edited'}
          </span>
        )}
        {mode === 'delete' && <DeletePrompt message={message} onDone={done} />}
      </div>
      {mine && !message.deleted_at && mode === 'view' && (
        <MessageActions
          onEdit={message.body ? () => setMode('edit') : undefined}
          onDelete={() => setMode('delete')}
        />
      )}
    </li>
  )
}
