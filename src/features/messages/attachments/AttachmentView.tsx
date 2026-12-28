import type { Attachment } from '../../../lib/types'
import { FileAttachment } from './FileAttachment'
import { ImageAttachment } from './ImageAttachment'
import { MediaAttachment } from './MediaAttachment'

export function AttachmentView({ attachment }: { attachment: Attachment }) {
  const kind = attachment.mime.split('/')[0]
  if (kind === 'image') return <ImageAttachment attachment={attachment} />
  if (kind === 'video' || kind === 'audio') return <MediaAttachment attachment={attachment} kind={kind} />
  return <FileAttachment attachment={attachment} />
}
