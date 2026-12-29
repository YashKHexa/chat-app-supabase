import { Button } from '@/components/ui/button'
import { Message, MessageContent, MessageFooter } from '@/components/ui/message'
import { MessageScrollerItem } from '@/components/ui/message-scroller'
import { MessageMeta } from './MessageMeta'
import { PendingFile } from './attachments/PendingFile'
import { TextBubble } from './TextBubble'
import type { Outgoing } from './useOutbox'

interface Props {
  item: Outgoing
  onRetry: () => void
  onDiscard: () => void
}

/** A message that is still being sent, or that failed. */
export function OutgoingItem({ item, onRetry, onDiscard }: Props) {
  const meta = <MessageMeta time={item.createdAt} receipt="Sending…" />
  return (
    <MessageScrollerItem className="pt-1">
      <Message align="end">
        <MessageContent className="w-auto max-w-[min(85%,36rem)] items-end gap-1">
          {item.files.map((file, i) => (
            <PendingFile key={i} file={file} state={item.error ? 'error' : 'uploading'} />
          ))}
          {item.body && (
            <TextBubble text={item.body} mine first last meta={!item.error && meta} pop />
          )}
          {item.error && (
            <MessageFooter role="alert" className="flex-wrap text-destructive">
              Not sent. {item.error}
              <Button variant="link" size="sm" onClick={onRetry}>
                Send again
              </Button>
              <Button variant="link" size="sm" onClick={onDiscard}>
                Remove
              </Button>
            </MessageFooter>
          )}
          {!item.error && !item.body && (
            <MessageFooter className="font-normal">{meta}</MessageFooter>
          )}
        </MessageContent>
      </Message>
    </MessageScrollerItem>
  )
}
