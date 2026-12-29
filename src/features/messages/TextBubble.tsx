import { cn } from 'cn'
import type { ReactNode } from 'react'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { BubbleMeta } from './BubbleMeta'
import { BubbleTail } from './BubbleTail'
import { isEmojiOnly } from './emoji/isEmojiOnly'
import { MessageText } from './MessageText'

interface Props {
  text: string
  mine: boolean
  /** Place in a run of messages from the same person. The last one gets the tail. */
  first: boolean
  last: boolean
  meta?: ReactNode
  /** Grows out of the sender's side. For messages that were just written. */
  pop?: boolean
  className?: string
}

export function TextBubble({ text, mine, first, last, meta, pop, className }: Props) {
  const motion = pop && [
    'animate-in duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] fade-in-0 zoom-in-75',
    mine ? 'origin-bottom-right' : 'origin-bottom-left',
  ]

  if (isEmojiOnly(text)) {
    return (
      <div className={cn('flex flex-col gap-0.5 px-1', mine && 'items-end', motion, className)}>
        <p className="text-4xl leading-tight">{text}</p>
        {meta && <div className="text-muted-foreground">{meta}</div>}
      </div>
    )
  }
  return (
    <Bubble variant={mine ? 'default' : 'outline'} className={cn('max-w-full', motion, className)}>
      <BubbleContent
        className={cn(
          mine && 'selection:bg-primary-foreground/20 [&_a]:outline-primary-foreground',
          // Corners between messages of a run are tighter, so the run reads as one shape.
          !first && (mine ? 'rounded-tr-sm' : 'rounded-tl-sm'),
          !last && (mine ? 'rounded-br-sm' : 'rounded-bl-sm'),
          last && (mine ? 'rounded-br-none' : 'rounded-bl-none'),
        )}
      >
        <MessageText>{text}</MessageText>
        {meta && <BubbleMeta mine={mine}>{meta}</BubbleMeta>}
      </BubbleContent>
      {last && <BubbleTail mine={mine} />}
    </Bubble>
  )
}
