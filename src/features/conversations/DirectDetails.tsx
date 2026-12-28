import { UserAvatar } from '@/components/UserAvatar'
import type { Conversation } from '@/lib/types'
import { MuteToggle } from './MuteToggle'

export function DirectDetails({ conversation }: { conversation: Conversation }) {
  const { title, avatar_path: path, other_username: username } = conversation
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <UserAvatar name={title} path={path} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-base font-medium">{title}</p>
          {username && <p className="truncate text-muted-foreground">@{username}</p>}
        </div>
      </div>
      <MuteToggle conversation={conversation} />
    </div>
  )
}
