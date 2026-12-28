import { X } from 'lucide-react'
import { IconButton } from '../../../components/IconButton'
import { formatSize } from '../../../lib/format'

interface Props {
  files: File[]
  onRemove: (file: File) => void
}

export function SelectedFiles({ files, onRemove }: Props) {
  if (!files.length) return null
  return (
    <ul aria-label="Files to send" className="flex flex-wrap gap-2 p-2">
      {files.map((file, i) => (
        <li
          key={i}
          className="flex max-w-full items-center gap-2 rounded-xl bg-muted pl-3 text-sm"
        >
          <span className="truncate">{file.name}</span>
          <span className="shrink-0 text-muted-foreground">{formatSize(file.size)}</span>
          <IconButton label={`Remove ${file.name}`} small onClick={() => onRemove(file)}>
            <X className="size-4" />
          </IconButton>
        </li>
      ))}
    </ul>
  )
}
