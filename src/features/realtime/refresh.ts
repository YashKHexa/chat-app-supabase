import type { QueryClient, QueryKey } from '@tanstack/react-query'

/** Fetches again. A fetch that is already running may have started too early, so it goes first. */
export async function refresh(queryClient: QueryClient, queryKey: QueryKey) {
  const joinRunning = { cancelRefetch: false }
  if (queryClient.isFetching({ queryKey })) {
    await queryClient.refetchQueries({ queryKey, type: 'active' }, joinRunning)
  }
  await queryClient.invalidateQueries({ queryKey }, joinRunning)
}
