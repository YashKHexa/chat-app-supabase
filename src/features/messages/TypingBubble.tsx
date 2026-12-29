import { cn } from 'cn'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageAvatar, MessageContent, MessageHeader } from '@/components/ui/message'
import { MessageScrollerItem } from '@/components/ui/message-scroller'
import { UserAvatar } from '@/components/UserAvatar'
import type { PersonSummary } from '@/lib/types'
import { BubbleTail } from './BubbleTail'

function describe(names: string[]) {
  if (names.length === 1) return `${names[0]} is typing…`
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing…`
  return 'Several people are typing…'
}

interface Props {
  people: PersonSummary[]
  /** Names and pictures are only useful in groups. */
  showSender: boolean
}

export function TypingBubble({ people, showSender }: Props) {
  const [first] = people
  return (
    <MessageScrollerItem className="pt-3">
      <Message>
        {showSender && (
          <MessageAvatar className="bg-transparent">
            <UserAvatar
              hue={first.hue}
              name={first.display_name}
              path={first.avatar_path}
              size="sm"
            />
          </MessageAvatar>
        )}
        <MessageContent className="w-auto items-start gap-1">
          <MessageHeader className={cn(!showSender && 'sr-only')}>
            {describe(people.map((person) => person.display_name))}
          </MessageHeader>
          <Bubble variant="outline" className="max-w-full">
            <BubbleContent className="flex h-10 items-center gap-1 rounded-bl-none">
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  style={{ animationDelay: `${delay}ms` }}
                  className="size-1.5 rounded-full bg-muted-foreground motion-safe:animate-typing"
                />
              ))}
            </BubbleContent>
            <BubbleTail mine={false} />
          </Bubble>
        </MessageContent>
      </Message>
    </MessageScrollerItem>
  )
}
