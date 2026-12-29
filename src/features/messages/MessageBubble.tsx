import { useState, type ReactNode } from 'react'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { MessageFooter } from '@/components/ui/message'
import type { Message } from '@/lib/types'
import { BubbleMeta } from './BubbleMeta'
import { TextBubble } from './TextBubble'

interface Props {
  message: Message
  mine: boolean
  first: boolean
  last: boolean
  meta: ReactNode
}

export function MessageBubble({ message, mine, first, last, meta }: Props) {
  // Your own messages already popped in while they were being sent.
  const [pop] = useState(() => !mine && Date.now() - Date.parse(message.created_at) < 3000)

  if (message.deleted_at) {
    return (
      <Bubble variant="outline" className="max-w-full">
        <BubbleContent className="border-dashed text-muted-foreground italic">
          Message deleted
          {meta && <BubbleMeta mine={false}>{meta}</BubbleMeta>}
        </BubbleContent>
      </Bubble>
    )
  }
  // Only files, so there is no bubble to put it in.
  if (!message.body) return meta && <MessageFooter className="font-normal">{meta}</MessageFooter>
  return (
    <TextBubble text={message.body} mine={mine} first={first} last={last} meta={meta} pop={pop} />
  )
}
