import { useEffect, useRef } from 'react'
import type { useMessages } from './queries'

/** Loads the next page when the returned element comes near the visible area. */
export function useLoadOlder(query: ReturnType<typeof useMessages>) {
  const top = useRef<HTMLDivElement>(null)
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query

  useEffect(() => {
    if (!top.current || !hasNextPage || isFetchingNextPage) return
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && void fetchNextPage(),
      { root: top.current.closest('[data-scroller]'), rootMargin: '400px' },
    )
    observer.observe(top.current)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  return top
}
