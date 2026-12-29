import { TypingDots } from '@/features/presence/TypingDots'
import { describeTyping, type Typist } from '@/features/presence/typing'

interface Props {
  typists: Typist[]
  group: boolean
}

/** Replaces the last message in the chat list while someone is typing. */
export function TypingPreview({ typists, group }: Props) {
  return (
    <span className="flex items-center gap-2 text-foreground">
      <TypingDots />
      <span className="truncate">
        {group ? describeTyping(typists.map((typist) => typist.name)) : 'Typing…'}
      </span>
    </span>
  )
}
