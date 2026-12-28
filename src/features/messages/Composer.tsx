import { SendHorizontal } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { AttachButton } from './attachments/AttachButton'
import { addFiles } from './attachments/files'
import { SelectedFiles } from './attachments/SelectedFiles'
import { isSendKey } from './keys'

interface Props {
  files: File[]
  setFiles: (files: File[]) => void
  onSend: (body: string, files: File[]) => void
  onTyping: () => void
  onStopped: () => void
}

export function Composer({ files, setFiles, onSend, onTyping, onStopped }: Props) {
  const [text, setText] = useState('')
  const input = useRef<HTMLTextAreaElement>(null)
  const body = text.trim()
  const canSend = !!body || files.length > 0

  function send(event: FormEvent) {
    event.preventDefault()
    if (!canSend) return
    onSend(body, files)
    setText('')
    setFiles([])
    onStopped()
    input.current?.focus()
  }

  function change(value: string) {
    setText(value)
    if (value.trim()) onTyping()
    else onStopped()
  }

  return (
    <form
      onSubmit={send}
      className="border-t bg-card p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <SelectedFiles
        files={files}
        onRemove={(file) => setFiles(files.filter((other) => other !== file))}
      />
      <div className="flex items-end gap-1">
        <AttachButton onPick={(added) => setFiles(addFiles(files, added))} />
        <textarea
          ref={input}
          rows={1}
          value={text}
          maxLength={4000}
          placeholder="Write a message"
          aria-label="Message"
          onChange={(event) => change(event.target.value)}
          onKeyDown={(event) => isSendKey(event) && send(event)}
          onPaste={(event) => {
            if (!event.clipboardData.files.length) return
            event.preventDefault()
            setFiles(addFiles(files, event.clipboardData.files))
          }}
          className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none rounded-xl bg-muted px-3.5 py-2.5 placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!canSend}
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/85 disabled:bg-muted disabled:text-muted-foreground"
        >
          <SendHorizontal className="size-5" />
        </button>
      </div>
    </form>
  )
}
