import { Button } from '@/components/ui/button'
import { Message, MessageContent, MessageFooter } from '@/components/ui/message'
import { MessageScrollerItem } from '@/components/ui/message-scroller'
import { PendingFile } from './attachments/PendingFile'
import { MessageBubble } from './MessageBubble'
import { MessageMeta } from './MessageMeta'
import type { Outgoing } from './useOutbox'

interface Props {
  item: Outgoing
  onRetry: () => void
  onDiscard: () => void
}

/** A message that is still being sent, or that failed. */
export function OutgoingItem({ item, onRetry, onDiscard }: Props) {
  return (
    <MessageScrollerItem className="pt-1">
      <Message align="end">
        <MessageContent className="w-auto max-w-[min(85%,36rem)] items-end gap-1">
          <MessageBubble
            text={item.body}
            files={item.files.map((file, i) => (
              <PendingFile key={i} file={file} state={item.error ? 'error' : 'uploading'} />
            ))}
            mine
            first
            last
            meta={!item.error && <MessageMeta time={item.createdAt} receipt="Sending…" />}
            pop
          />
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
        </MessageContent>
      </Message>
    </MessageScrollerItem>
  )
}
