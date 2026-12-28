import { BellOff } from 'lucide-react'
import type { Conversation } from '../../lib/types'
import { useMe } from '../auth/session'
import { useSetMuted } from './actions'

export function MuteToggle({ conversation }: { conversation: Conversation }) {
  const me = useMe()
  const setMuted = useSetMuted(conversation.id, me.id)
  return (
    <label className="flex min-h-11 items-center gap-3">
      <BellOff className="size-5 text-muted-foreground" aria-hidden />
      <span className="flex-1">Mute notifications</span>
      <input
        type="checkbox"
        className="size-5 accent-primary"
        checked={setMuted.isPending ? setMuted.variables : conversation.muted}
        onChange={(event) => setMuted.mutate(event.target.checked)}
      />
    </label>
  )
}
