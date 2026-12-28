import { Avatar } from '../../components/Avatar'
import type { Conversation, Member } from '../../lib/types'
import { useMe } from '../auth/session'
import { useOnlineUsers } from '../presence/online'
import { MemberMenu } from './MemberMenu'

const roleNames = { owner: ' · Owner', admin: ' · Admin', member: '' }

export function MemberRow({ member, conversation }: { member: Member; conversation: Conversation }) {
  const me = useMe()
  const online = useOnlineUsers()
  const { profile, role } = member

  return (
    <li className="flex items-center gap-3 py-2">
      <Avatar
        name={profile.display_name}
        path={profile.avatar_path}
        online={online.has(profile.id)}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">
          {profile.display_name}
          {profile.id === me.id && ' (you)'}
        </span>
        <span className="block truncate text-sm text-muted-foreground">
          @{profile.username}
          {roleNames[role]}
        </span>
      </span>
      {profile.id !== me.id && <MemberMenu member={member} conversation={conversation} />}
    </li>
  )
}
