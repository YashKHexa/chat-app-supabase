import { SwitchField } from '@/components/SwitchField'
import { useMe } from '@/features/auth/session'
import type { Conversation } from '@/lib/types'
import { useSetMuted } from './actions'

export function MuteToggle({ conversation }: { conversation: Conversation }) {
  const me = useMe()
  const setMuted = useSetMuted(conversation.id, me.id)
  return (
    <SwitchField
      label="Mute notifications"
      description="New messages still show up in your chat list."
      checked={setMuted.isPending ? setMuted.variables : conversation.muted}
      onChange={(muted) => setMuted.mutate(muted)}
    />
  )
}
