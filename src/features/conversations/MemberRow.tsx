import { Badge } from '@/components/ui/badge'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'
import { UserAvatar } from '@/components/UserAvatar'
import { useMe } from '@/features/auth/session'
import { useOnlineUsers } from '@/features/presence/online'
import type { Conversation, Member } from '@/lib/types'
import { MemberMenu } from './MemberMenu'

const roleNames = { owner: 'Owner', admin: 'Admin', member: '' }

export function MemberRow({
  member,
  conversation,
}: {
  member: Member
  conversation: Conversation
}) {
  const me = useMe()
  const online = useOnlineUsers()
  const { profile, role } = member
  const isMe = profile.id === me.id

  return (
    <Item className="px-0">
      <ItemMedia>
        <UserAvatar
          hue={profile.hue}
          name={profile.display_name}
          path={profile.avatar_path}
          online={online.has(profile.id)}
        />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle>
          {profile.display_name}
          {isMe && ' (you)'}
        </ItemTitle>
        <ItemDescription className="line-clamp-1">@{profile.username}</ItemDescription>
      </ItemContent>
      <ItemActions>
        {roleNames[role] && <Badge variant="secondary">{roleNames[role]}</Badge>}
        {!isMe && <MemberMenu member={member} conversation={conversation} />}
      </ItemActions>
    </Item>
  )
}
