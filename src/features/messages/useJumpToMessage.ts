import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { useMessageScroller } from '@/components/ui/message-scroller'
import type { Message } from '@/lib/types'
import type { useMessages } from './queries'

const flash = [
  { backgroundColor: 'color-mix(in oklab, var(--primary) 35%, transparent)' },
  { backgroundColor: 'transparent' },
]

/** Opens the message in the address (?m=id), loading older pages until it is found. */
export function useJumpToMessage(messages: Message[], query: ReturnType<typeof useMessages>) {
  const [params, setParams] = useSearchParams()
  const { scrollToMessage } = useMessageScroller()
  const target = params.get('m')
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query

  useEffect(() => {
    if (!target || isFetchingNextPage) return
    const found = messages.some((message) => message.id === target)
    if (!found && hasNextPage) {
      void fetchNextPage()
      return
    }
    // Wait a frame: the scroller first restores its place after older messages are added.
    const frame = requestAnimationFrame(() => {
      if (found) {
        scrollToMessage(target, { align: 'center', behavior: 'auto' })
        document.querySelector(`[data-message-id="${target}"]`)?.animate(flash, 2000)
      }
      setParams({}, { replace: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [target, messages, hasNextPage, isFetchingNextPage, fetchNextPage, scrollToMessage, setParams])
}
