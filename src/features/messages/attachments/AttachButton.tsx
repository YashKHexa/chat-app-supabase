import { Paperclip } from 'lucide-react'
import { useRef } from 'react'
import { IconButton } from '../../../components/IconButton'

export function AttachButton({ onPick }: { onPick: (files: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <IconButton label="Attach files" onClick={() => input.current?.click()}>
        <Paperclip className="size-5" />
      </IconButton>
      <input
        ref={input}
        type="file"
        multiple
        aria-label="Choose files"
        className="hidden"
        onChange={({ target }) => {
          onPick([...(target.files ?? [])])
          target.value = ''
        }}
      />
    </>
  )
}
