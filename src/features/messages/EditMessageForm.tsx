import { useState } from 'react'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from '@/components/ui/input-group'
import type { Message } from '@/lib/types'
import { useEditMessage } from './actions'
import { isSendKey } from './keys'

export function EditMessageForm({ message, onDone }: { message: Message; onDone: () => void }) {
  const [text, setText] = useState(message.body)
  const edit = useEditMessage(message)
  const body = text.trim()

  function save() {
    if (body === message.body) onDone()
    else if (body) edit.mutate(body, { onSuccess: onDone })
  }

  return (
    <InputGroup className="w-80 max-w-full">
      <InputGroupTextarea
        autoFocus
        aria-label="Edit message"
        value={text}
        maxLength={4000}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onDone()
          if (isSendKey(event)) {
            event.preventDefault()
            save()
          }
        }}
        className="max-h-60 min-h-11 md:text-base"
      />
      <InputGroupAddon align="block-end" className="justify-end">
        <InputGroupButton size="sm" onClick={onDone}>
          Cancel
        </InputGroupButton>
        <InputGroupButton
          size="sm"
          variant="default"
          disabled={!body || edit.isPending}
          onClick={save}
        >
          Save
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
