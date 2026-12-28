import { FileText } from 'lucide-react'
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '@/components/ui/attachment'
import { formatSize } from '@/lib/format'
import type { Attachment as FileInfo } from '@/lib/types'
import { useFileUrl } from './useFileUrl'

export function FileAttachment({ attachment }: { attachment: FileInfo }) {
  const { data: url, isError } = useFileUrl(attachment.path, attachment.name)
  return (
    <Attachment state={isError ? 'error' : 'done'}>
      <AttachmentMedia>
        <FileText />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{attachment.name}</AttachmentTitle>
        <AttachmentDescription>
          {isError ? 'No longer available' : formatSize(attachment.size)}
        </AttachmentDescription>
      </AttachmentContent>
      {url && (
        <AttachmentTrigger render={<a href={url} aria-label={`Download ${attachment.name}`} />} />
      )}
    </Attachment>
  )
}
