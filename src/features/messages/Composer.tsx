import { SendHorizontal } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { IconButton } from '@/components/IconButton'
import { InputGroup, InputGroupAddon, InputGroupTextarea } from '@/components/ui/input-group'
import { AttachButton } from './attachments/AttachButton'
import { addFiles } from './attachments/files'
import { SelectedFiles } from './attachments/SelectedFiles'
import { EmojiButton } from './emoji/EmojiButton'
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
      className="border-t bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-2">
        <SelectedFiles
          files={files}
          onRemove={(file) => setFiles(files.filter((other) => other !== file))}
        />
        <InputGroup>
          <InputGroupAddon className="gap-1 self-end">
            <AttachButton onPick={(added) => setFiles(addFiles(files, added))} />
            <EmojiButton input={input} />
          </InputGroupAddon>
          <InputGroupTextarea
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
            className="max-h-40 min-h-0 md:text-base"
          />
          <InputGroupAddon align="inline-end" className="self-end">
            <IconButton
              label="Send"
              type="submit"
              variant="default"
              size="icon-sm"
              disabled={!canSend}
            >
              <SendHorizontal />
            </IconButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </form>
  )
}
