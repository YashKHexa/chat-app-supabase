import { useState } from 'react'
import type { Message } from '../../lib/types'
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
    <div className="grid gap-2">
      <textarea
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
        className="field-sizing-content max-h-60 w-80 max-w-full resize-none rounded-2xl border border-line bg-surface px-3.5 py-2"
      />
      <span className="flex justify-end gap-4 px-1 text-sm font-medium">
        <button type="button" onClick={onDone}>
          Cancel
        </button>
        <button type="button" onClick={save} disabled={!body || edit.isPending}>
          Save
        </button>
      </span>
    </div>
  )
}
