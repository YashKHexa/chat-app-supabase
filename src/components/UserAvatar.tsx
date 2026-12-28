import { avatarUrl } from '@/lib/supabase'
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from './ui/avatar'

interface Props {
  name: string
  path?: string | null
  size?: 'sm' | 'default' | 'lg'
  online?: boolean
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0]?.toUpperCase() ?? '')
    .join('')
}

export function UserAvatar({ name, path, size, online = false }: Props) {
  return (
    <Avatar size={size}>
      {path && <AvatarImage src={avatarUrl(path)} alt="" />}
      <AvatarFallback aria-hidden>{initials(name)}</AvatarFallback>
      {online && (
        <AvatarBadge>
          <span className="sr-only">Online</span>
        </AvatarBadge>
      )}
    </Avatar>
  )
}
