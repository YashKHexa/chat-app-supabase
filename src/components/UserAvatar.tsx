import { cn } from 'cn'
import { hueStyle } from '@/lib/hue'
import { avatarUrl } from '@/lib/supabase'
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from './ui/avatar'

interface Props {
  /** Grey without one, for deleted accounts. */
  hue: number | null | undefined
  name: string
  path?: string | null
  size?: 'sm' | 'default' | 'lg'
  online?: boolean
  group?: boolean
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0]?.toUpperCase() ?? '')
    .join('')
}

export function UserAvatar({ hue, name, path, size, online = false, group = false }: Props) {
  return (
    <Avatar
      style={hueStyle(hue)}
      size={size}
      className={cn(group && 'rounded-lg data-[size=lg]:rounded-2xl')}
    >
      {path && <AvatarImage src={avatarUrl(path)} alt="" />}
      <AvatarFallback aria-hidden className={cn(hue != null && 'bg-person text-white')}>
        {initials(name)}
      </AvatarFallback>
      {online && (
        <AvatarBadge>
          <span className="sr-only">Online</span>
        </AvatarBadge>
      )}
    </Avatar>
  )
}
