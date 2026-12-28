import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoadError } from '@/components/LoadError'
import { SwitchField } from '@/components/SwitchField'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/components/ui/toast'
import { disablePush, enablePush, getPushState } from './push'

const explanations = {
  on: 'This device shows new messages, even with Konvo closed.',
  off: 'Turn on to see new messages on this device, even with Konvo closed.',
  blocked: 'Blocked. Allow notifications for this site in your browser settings, then reload.',
  unsupported: 'Not available here. On an iPhone, add Konvo to your home screen first.',
}

export function NotificationSettings() {
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: ['push-state'], queryFn: getPushState })
  const toggle = useMutation({
    mutationFn: (on: boolean) => (on ? enablePush() : disablePush()),
    onError: () =>
      toast.add({ title: 'Notifications could not be changed. Try again.', type: 'error' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['push-state'] }),
  })
  const state = query.data

  if (query.isPending) return <Skeleton className="h-11" />
  if (!state) {
    return (
      <LoadError
        title="Notification settings could not be loaded"
        onRetry={() => void query.refetch()}
      />
    )
  }
  return (
    <SwitchField
      label="Message notifications"
      description={explanations[state]}
      checked={toggle.isPending ? toggle.variables : state === 'on'}
      disabled={toggle.isPending || state === 'blocked' || state === 'unsupported'}
      onChange={(on) => toggle.mutate(on)}
    />
  )
}
