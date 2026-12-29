import { Skeleton } from '@/components/ui/skeleton'
import type { Attachment } from '@/lib/types'
import { FileAttachment } from './FileAttachment'
import { useFileUrl } from './useFileUrl'

const MAX_SIDE = 320

export function ImageAttachment({ attachment }: { attachment: Attachment }) {
  const { data: url, isError } = useFileUrl(attachment.path)
  const { width = 4, height = 3 } = attachment
  if (isError) return <FileAttachment attachment={attachment} />

  // The space is reserved up front so the thread does not jump when the picture loads.
  const size = {
    aspectRatio: `${width} / ${height}`,
    width: Math.min(MAX_SIDE, (MAX_SIDE * width) / height),
  }
  if (!url) return <Skeleton style={size} className="max-w-full rounded-lg" />
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      style={size}
      className="block max-w-full overflow-hidden rounded-lg bg-background"
    >
      <img src={url} alt={attachment.name} loading="lazy" className="size-full object-cover" />
    </a>
  )
}
