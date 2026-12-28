import { Bubble, BubbleContent } from '@/components/ui/bubble'
import type { Message } from '@/lib/types'
import { MessageText } from './MessageText'

export function MessageBubble({ message, mine }: { message: Message; mine: boolean }) {
  if (message.deleted_at) {
    return (
      <Bubble variant="outline" className="max-w-full">
        <BubbleContent className="text-muted-foreground italic">Message deleted</BubbleContent>
      </Bubble>
    )
  }
  if (!message.body) return null
  return (
    <Bubble variant={mine ? 'tinted' : 'outline'} className="max-w-full">
      <BubbleContent>
        <MessageText>{message.body}</MessageText>
      </BubbleContent>
    </Bubble>
  )
}
