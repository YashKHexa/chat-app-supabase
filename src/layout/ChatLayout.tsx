import { cn } from 'cn'
import { Outlet, useMatch } from 'react-router'
import { useMe } from '@/features/auth/session'
import { Sidebar } from '@/features/conversations/Sidebar'
import { PresenceProvider } from '@/features/presence/PresenceProvider'
import { useServiceWorker } from '@/features/push/useServiceWorker'
import { useUserChannel } from '@/features/realtime/useUserChannel'

/** Chat list on the left, page on the right. On phones, one of them at a time. */
export function ChatLayout() {
  const me = useMe()
  const atHome = useMatch('/')
  useUserChannel(me.id)
  useServiceWorker()

  return (
    <PresenceProvider userId={me.id}>
      <div className="flex h-full">
        <aside
          className={cn(
            'w-full border-r bg-card md:block md:w-88 md:shrink-0',
            !atHome && 'hidden',
          )}
        >
          <Sidebar />
        </aside>
        <main className={cn('min-w-0 flex-1 md:block', atHome && 'hidden')}>
          <Outlet />
        </main>
      </div>
    </PresenceProvider>
  )
}
