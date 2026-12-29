import { useState } from 'react'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import type { Message } from '@/lib/types'
import { TextBubble } from './TextBubble'

interface Props {
  message: Message
  mine: boolean
  first: boolean
  last: boolean
}

export function MessageBubble({ message, mine, first, last }: Props) {
  // Your own messages already popped in while they were being sent.
  const [pop] = useState(() => !mine && Date.now() - Date.parse(message.created_at) < 3000)

  if (message.deleted_at) {
    return (
      <Bubble variant="outline" className="max-w-full">
        <BubbleContent className="border-dashed text-muted-foreground italic">
          Message deleted
        </BubbleContent>
      </Bubble>
    )
  }
  if (!message.body) return null
  return <TextBubble text={message.body} mine={mine} first={first} last={last} pop={pop} />
}
