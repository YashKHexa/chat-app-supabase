import { avatarUrl } from '../lib/supabase'

const sizes = { sm: 'size-8 text-xs', md: 'size-11 text-base', lg: 'size-20 text-2xl' }

interface Props {
  name: string
  path?: string | null
  size?: keyof typeof sizes
  online?: boolean
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0]?.toUpperCase() ?? '')
    .join('')
}

export function Avatar({ name, path, size = 'md', online = false }: Props) {
  return (
    <span className={`relative inline-block shrink-0 ${sizes[size]}`}>
      {path ? (
        <img
          src={avatarUrl(path)}
          alt=""
          className="size-full rounded-full bg-muted object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="grid size-full place-items-center rounded-full bg-border font-semibold text-muted-foreground"
        >
          {initials(name)}
        </span>
      )}
      {online && (
        <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-card bg-online">
          <span className="sr-only">Online</span>
        </span>
      )}
    </span>
  )
}
