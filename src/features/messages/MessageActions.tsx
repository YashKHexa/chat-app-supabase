import { Pencil, Trash2 } from 'lucide-react'
import { IconButton } from '../../components/IconButton'

interface Props {
  /** Left out when there is no text to edit. */
  onEdit?: () => void
  onDelete: () => void
}

/** Appears on hover or focus, and is always visible on touch screens. */
export function MessageActions({ onEdit, onDelete }: Props) {
  return (
    <span className="flex self-center opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
      {onEdit && (
        <IconButton label="Edit message" small onClick={onEdit}>
          <Pencil className="size-4" />
        </IconButton>
      )}
      <IconButton label="Delete message" small onClick={onDelete}>
        <Trash2 className="size-4" />
      </IconButton>
    </span>
  )
}
