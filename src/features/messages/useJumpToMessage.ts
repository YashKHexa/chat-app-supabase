import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import type { Message } from '../../lib/types'
import type { useMessages } from './queries'

const flash = [{ backgroundColor: 'rgb(246 168 33 / 0.35)' }, { backgroundColor: 'transparent' }]

/** Opens the message in the address (?m=id), loading older pages until it is found. */
export function useJumpToMessage(messages: Message[], query: ReturnType<typeof useMessages>) {
  const [params, setParams] = useSearchParams()
  const target = params.get('m')
  const { isPending, hasNextPage, isFetchingNextPage, fetchNextPage } = query

  useEffect(() => {
    if (!target || isPending || isFetchingNextPage) return
    const found = messages.some((message) => message.id === target)
    if (!found && hasNextPage) {
      void fetchNextPage()
      return
    }
    const element = document.getElementById(`message-${target}`)
    element?.scrollIntoView({ block: 'center' })
    element?.animate(flash, 2000)
    setParams({}, { replace: true })
  }, [target, messages, isPending, hasNextPage, isFetchingNextPage, fetchNextPage, setParams])
}
