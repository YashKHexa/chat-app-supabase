import type { Attachment } from '@/lib/types'
import { FileAttachment } from './FileAttachment'
import { useFileUrl } from './useFileUrl'

const styles = {
  video: 'max-h-80 max-w-full rounded-lg bg-background',
  audio: 'w-80 max-w-full',
}

interface Props {
  attachment: Attachment
  kind: keyof typeof styles
}

export function MediaAttachment({ attachment, kind: Media }: Props) {
  const { data: url, isError } = useFileUrl(attachment.path)
  if (isError) return <FileAttachment attachment={attachment} />
  return (
    <Media
      controls
      preload="metadata"
      src={url}
      aria-label={attachment.name}
      className={styles[Media]}
    />
  )
}
