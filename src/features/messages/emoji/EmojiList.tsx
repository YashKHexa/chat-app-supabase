import { EmojiPicker, type EmojiPickerListComponents } from 'frimousse'
import { Spinner } from '@/components/ui/spinner'

const components: Partial<EmojiPickerListComponents> = {
  CategoryHeader: ({ category, ...props }) => (
    <div {...props} className="bg-popover px-1.5 py-2 text-xs font-medium text-muted-foreground">
      {category.label}
    </div>
  ),
  Emoji: ({ emoji, ...props }) => (
    <button
      {...props}
      type="button"
      className="flex size-9 items-center justify-center rounded-md text-xl data-active:bg-accent pointer-coarse:size-10"
    >
      {emoji.emoji}
    </button>
  ),
}

export function EmojiList() {
  return (
    <EmojiPicker.Viewport className="h-64 scrollbar-thin">
      <EmojiPicker.Loading className="absolute inset-0 flex items-center justify-center">
        <Spinner aria-label="Loading emoji" className="size-5 text-muted-foreground" />
      </EmojiPicker.Loading>
      <EmojiPicker.Empty className="absolute inset-0 flex items-center justify-center text-muted-foreground">
        No emoji found.
      </EmojiPicker.Empty>
      <EmojiPicker.List components={components} className="select-none" />
    </EmojiPicker.Viewport>
  )
}
