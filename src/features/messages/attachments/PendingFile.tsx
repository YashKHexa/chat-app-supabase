import { FileText, X } from 'lucide-react'
import { useMemo } from 'react'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment'
import { formatSize } from '@/lib/format'

interface Props {
  file: File
  state?: 'uploading' | 'error'
  onRemove?: () => void
}

/** A file on this device that has not been sent yet. */
export function PendingFile({ file, state, onRemove }: Props) {
  const preview = useMemo(
    () => (file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined),
    [file],
  )
  return (
    <Attachment size="sm" state={state} role="listitem" className="max-w-64">
      <AttachmentMedia variant={preview ? 'image' : 'icon'}>
        {preview ? (
          <img src={preview} alt="" onLoad={() => URL.revokeObjectURL(preview)} />
        ) : (
          <FileText />
        )}
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{file.name}</AttachmentTitle>
        <AttachmentDescription>{formatSize(file.size)}</AttachmentDescription>
      </AttachmentContent>
      {onRemove && (
        <AttachmentActions>
          <AttachmentAction size="icon-sm" aria-label={`Remove ${file.name}`} onClick={onRemove}>
            <X />
          </AttachmentAction>
        </AttachmentActions>
      )}
    </Attachment>
  )
}
