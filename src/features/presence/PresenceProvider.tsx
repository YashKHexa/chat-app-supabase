import { useEffect, useState, type ReactNode } from 'react'
import { joinChannel } from '@/features/realtime/channel'
import { OnlineContext } from './online'
import { useLastSeen } from './useLastSeen'

export function PresenceProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [online, setOnline] = useState<ReadonlySet<string>>(new Set())
  useLastSeen()

  useEffect(
    () =>
      joinChannel('presence:online', {
        config: { presence: { key: userId } },
        setup: (channel) =>
          channel.on('presence', { event: 'sync' }, () =>
            setOnline(new Set(Object.keys(channel.presenceState()))),
          ),
        onJoined: (channel) => void channel.track({}),
      }),
    [userId],
  )

  return <OnlineContext value={online}>{children}</OnlineContext>
}
