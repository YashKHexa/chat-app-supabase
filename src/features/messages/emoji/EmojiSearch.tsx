import { EmojiPicker } from 'frimousse'
import { Search } from 'lucide-react'
import { InputGroup, InputGroupAddon } from '@/components/ui/input-group'

export function EmojiSearch() {
  return (
    <InputGroup>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <EmojiPicker.Search
        // Gives the group its focus ring.
        data-slot="input-group-control"
        placeholder="Search emoji"
        aria-label="Search emoji"
        className="h-full min-w-0 flex-1 appearance-none px-2.5 text-base outline-none placeholder:text-muted-foreground md:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
    </InputGroup>
  )
}
