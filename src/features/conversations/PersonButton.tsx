import { Check } from 'lucide-react'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'
import { UserAvatar } from '@/components/UserAvatar'
import type { PersonSummary } from '@/lib/types'

interface Props {
  person: PersonSummary
  /** Left out when picking someone acts straight away. */
  selected?: boolean
  disabled?: boolean
  onClick: () => void
}

export function PersonButton({ person, selected, disabled, onClick }: Props) {
  return (
    <Item
      render={
        <button type="button" disabled={disabled} aria-pressed={selected} onClick={onClick} />
      }
      className="text-left hover:bg-muted disabled:opacity-50"
    >
      <ItemMedia>
        <UserAvatar hue={person.hue} name={person.display_name} path={person.avatar_path} />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle>{person.display_name}</ItemTitle>
        <ItemDescription className="line-clamp-1">@{person.username}</ItemDescription>
      </ItemContent>
      {selected && (
        <ItemActions>
          <Check className="size-5" aria-hidden />
        </ItemActions>
      )}
    </Item>
  )
}
