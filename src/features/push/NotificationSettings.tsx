import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '../../components/Button'
import { toast } from '../../lib/toast'
import { disablePush, enablePush, getPushState } from './push'

const explanations = {
  on: 'You get a notification on this device for new messages.',
  off: 'Get a notification on this device for new messages, even with Konvo closed.',
  blocked:
    'Notifications are blocked. Allow them for this site in your browser settings, then reload.',
  unsupported:
    'This browser cannot show notifications. On an iPhone, add Konvo to your home screen first.',
}

export function NotificationSettings() {
  const queryClient = useQueryClient()
  const { data: state } = useQuery({ queryKey: ['push-state'], queryFn: getPushState })
  const toggle = useMutation({
    mutationFn: () => (state === 'on' ? disablePush() : enablePush()),
    onError: () => toast('Notifications could not be changed. Try again.'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['push-state'] }),
  })

  if (!state) return null
  return (
    <>
      <p className="text-muted-foreground">{explanations[state]}</p>
      {(state === 'on' || state === 'off') && (
        <Button
          variant="secondary"
          className="justify-self-start"
          busy={toggle.isPending}
          onClick={() => toggle.mutate()}
        >
          {state === 'on' ? 'Turn off notifications' : 'Turn on notifications'}
        </Button>
      )}
    </>
  )
}
