import { AttachmentGroup } from '@/components/ui/attachment'
import { PendingFile } from './PendingFile'

interface Props {
  files: File[]
  onRemove: (file: File) => void
}

export function SelectedFiles({ files, onRemove }: Props) {
  if (!files.length) return null
  return (
    <AttachmentGroup
      role="list"
      aria-label="Files to send"
      className="*:data-[slot=attachment]:max-w-64"
    >
      {files.map((file, i) => (
        <PendingFile key={i} file={file} onRemove={() => onRemove(file)} />
      ))}
    </AttachmentGroup>
  )
}
