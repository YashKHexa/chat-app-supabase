import { Item, ItemContent, ItemMedia } from './ui/item'
import { Skeleton } from './ui/skeleton'

interface Props {
  label: string
  count?: number
  avatars?: boolean
}

/** Stands in for a list of people, chats or results while it loads. */
export function RowSkeletons({ label, count = 3, avatars = true }: Props) {
  return (
    <div role="status" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <Item key={i}>
          {avatars && (
            <ItemMedia>
              <Skeleton className="size-11 rounded-full" />
            </ItemMedia>
          )}
          <ItemContent className="gap-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3.5 w-3/4" />
          </ItemContent>
        </Item>
      ))}
    </div>
  )
}
