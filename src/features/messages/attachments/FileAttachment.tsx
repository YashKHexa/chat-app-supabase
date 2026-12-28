import { Download, FileText } from 'lucide-react'
import { formatSize } from '../../../lib/format'
import type { Attachment } from '../../../lib/types'
import { useFileUrl } from './useFileUrl'

export function FileAttachment({ attachment }: { attachment: Attachment }) {
  const { data: url, isError } = useFileUrl(attachment.path, attachment.name)
  return (
    <a
      href={url}
      className="flex max-w-full items-center gap-3 rounded-xl border bg-card p-3"
    >
      <FileText className="size-6 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{attachment.name}</span>
        <span className="block text-sm text-muted-foreground">
          {isError ? 'No longer available' : formatSize(attachment.size)}
        </span>
      </span>
      {url && <Download className="size-5 shrink-0 text-muted-foreground" aria-label="Download" />}
    </a>
  )
}
