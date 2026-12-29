import { Smile } from 'lucide-react'
import type { RefObject } from 'react'
import { IconButton } from '@/components/IconButton'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { EmojiPanel } from './EmojiPanel'

/** Adds emoji to a text field at the cursor. Stays open, so several can be picked. */
export function EmojiButton({ input }: { input: RefObject<HTMLTextAreaElement | null> }) {
  function insert(emoji: string) {
    const field = input.current
    if (!field || field.textLength + emoji.length > field.maxLength) return
    field.setRangeText(emoji, field.selectionStart, field.selectionEnd, 'end')
    // Runs the field's onChange, the same as typing.
    field.dispatchEvent(new InputEvent('input', { bubbles: true }))
  }

  return (
    <Popover>
      <PopoverTrigger render={<IconButton label="Add emoji" size="icon-sm" />}>
        <Smile />
      </PopoverTrigger>
      <PopoverContent
        aria-label="Emoji"
        side="top"
        align="start"
        sideOffset={12}
        finalFocus={input}
        className="w-auto"
      >
        <EmojiPanel onPick={insert} />
      </PopoverContent>
    </Popover>
  )
}
