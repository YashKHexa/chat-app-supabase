import { UserAvatar } from '@/components/UserAvatar'
import { Separator } from '@/components/ui/separator'
import type { Conversation } from '@/lib/types'
import { DeleteConversation } from './DeleteConversation'
import { MuteToggle } from './MuteToggle'

export function DirectDetails({ conversation }: { conversation: Conversation }) {
  const { title, hue, avatar_path: path, other_username: username } = conversation
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <UserAvatar hue={hue} name={title} path={path} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-base font-medium">{title}</p>
          {username && <p className="truncate text-muted-foreground">@{username}</p>}
        </div>
      </div>
      <MuteToggle conversation={conversation} />
      <Separator />
      <DeleteConversation conversation={conversation} />
    </div>
  )
}
