import { cn } from 'cn'
import type { ReactNode } from 'react'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { BubbleTail } from './BubbleTail'
import { isEmojiOnly } from './emoji/isEmojiOnly'
import { MessageText } from './MessageText'

interface Props {
  text: string
  /** Pictures, videos, audio and other files, shown above the text. */
  files: ReactNode[]
  deleted?: boolean
  mine: boolean
  /** Place in a run of messages from the same person. The last one gets the tail. */
  first: boolean
  last: boolean
  /** Time and ticks. */
  meta: ReactNode
  /** Grows out of the sender's side. For messages that were just written. */
  pop?: boolean
}

/** The one bubble for every kind of message, also while it is being sent. */
export function MessageBubble({ text, files, deleted, mine, first, last, meta, pop }: Props) {
  const hasFiles = files.length > 0
  const onlyEmoji = !hasFiles && isEmojiOnly(text)
  const tail = last && !deleted && !onlyEmoji
  const body = deleted ? (
    <i className="text-muted-foreground">Message deleted</i>
  ) : (
    text && <MessageText>{text}</MessageText>
  )

  return (
    <Bubble
      variant={onlyEmoji ? 'ghost' : mine && !deleted ? 'default' : 'outline'}
      className={cn(
        // The width of a picture plus the padding, so a long text leaves no empty space next to it.
        hasFiles ? 'max-w-[min(100%,21rem)]' : 'max-w-full',
        pop && 'animate-in duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] fade-in-0 zoom-in-75',
        mine ? 'origin-bottom-right' : 'origin-bottom-left',
      )}
    >
      <BubbleContent
        className={cn(
          hasFiles && 'p-1.5',
          deleted && 'border-dashed',
          // Corners between messages of a run are tighter, so the run reads as one shape.
          !first && (mine ? 'rounded-tr-sm' : 'rounded-tl-sm'),
          !last && (mine ? 'rounded-br-sm' : 'rounded-bl-sm'),
          tail && (mine ? 'rounded-br-none' : 'rounded-bl-none'),
        )}
      >
        {hasFiles && (
          <div className="flex flex-col items-center gap-1.5 *:data-[slot=attachment]:w-full">
            {files}
          </div>
        )}
        <div
          className={cn(
            'empty:hidden',
            hasFiles && 'px-2 pt-1',
            onlyEmoji && ['flex flex-col text-4xl leading-tight', mine && 'items-end'],
          )}
        >
          {body}
          {meta && (
            <span
              className={cn(
                'text-muted-foreground',
                // After the last word if there is room, and on its own line if not.
                !onlyEmoji && ['float-right -mr-1 ml-3', body && 'mt-2'],
              )}
            >
              {meta}
            </span>
          )}
        </div>
      </BubbleContent>
      {tail && <BubbleTail mine={mine} />}
    </Bubble>
  )
}
