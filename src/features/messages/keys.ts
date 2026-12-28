import type { KeyboardEvent } from 'react'

/** Enter sends. Shift+Enter makes a new line, and Enter while composing picks a character. */
export const isSendKey = (event: KeyboardEvent) =>
  event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing
