import { useEffect } from 'react'
import type { Conversation } from '../../lib/types'

/** Shows the number of unread chats in the browser tab. */
export function useUnreadTitle(conversations: Conversation[] = []) {
  const unread = conversations.filter((c) => c.unread_count > 0 && !c.muted).length
  useEffect(() => {
    document.title = unread ? `(${unread}) Konvo` : 'Konvo'
  }, [unread])
}
