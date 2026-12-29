import { defaultEmojiDataResolver, EmojiPicker, type EmojiDataResolver } from 'frimousse'
import { useState } from 'react'
import { LoadError } from '@/components/LoadError'
import { EmojiList } from './EmojiList'
import { EmojiSearch } from './EmojiSearch'
import { readSkinTone } from './skinTone'
import { SkinToneButton } from './SkinToneButton'

export function EmojiPanel({ onPick }: { onPick: (emoji: string) => void }) {
  const [failed, setFailed] = useState(false)

  // Without this, the picker would keep loading forever when it fails.
  const load: EmojiDataResolver = async (locale, options) => {
    try {
      return await defaultEmojiDataResolver(locale, options)
    } catch (error) {
      if (!options.signal?.aborted) setFailed(true)
      throw error
    }
  }

  if (failed) {
    return <LoadError title="Emoji could not be loaded" onRetry={() => setFailed(false)} />
  }
  return (
    <EmojiPicker.Root
      columns={8}
      // In the public folder. The default is an outside CDN.
      emojibaseUrl="/emoji"
      resolveEmojiData={load}
      skinTone={readSkinTone()}
      onEmojiSelect={({ emoji }) => onPick(emoji)}
      className="flex flex-col gap-2"
    >
      <EmojiSearch />
      <EmojiList />
      <div className="flex items-center gap-2 pl-1.5 text-muted-foreground">
        <EmojiPicker.ActiveEmoji>
          {({ emoji }) => (
            <span className="w-0 flex-1 truncate">{emoji?.label ?? 'Pick an emoji'}</span>
          )}
        </EmojiPicker.ActiveEmoji>
        <SkinToneButton />
      </div>
    </EmojiPicker.Root>
  )
}
