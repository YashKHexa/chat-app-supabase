import { supabase } from '@/lib/supabase'
import { toast } from '@/components/ui/toast'
import type { Attachment } from '@/lib/types'

const MAX_FILES = 10
const MAX_BYTES = 25 * 1024 * 1024

// Keep in step with the chat-attachments bucket in supabase/migrations.
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'audio/mpeg',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/webm',
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/zip',
  'application/x-zip-compressed',
  'application/msword',
  'application/vnd.ms-excel',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
])

/** Why a file cannot be sent, or null if it can. */
function fileProblem(file: File): string | null {
  if (file.size > MAX_BYTES) return `${file.name} is larger than 25 MB.`
  if (file.size === 0) return `${file.name} is empty.`
  if (!ALLOWED_TYPES.has(file.type)) return `${file.name} is a type of file that cannot be sent.`
  return null
}

async function imageSize(file: File) {
  if (!file.type.startsWith('image/')) return {}
  try {
    const image = await createImageBitmap(file)
    const size = { width: image.width, height: image.height }
    image.close()
    return size
  } catch {
    return {}
  }
}

export async function uploadFile(
  conversationId: string,
  userId: string,
  file: File,
): Promise<Attachment> {
  // Storage only accepts plain characters in paths. The real name is kept on the message.
  const safeName = file.name.replace(/[^A-Za-z0-9._-]+/g, '_').slice(-80)
  const path = `${conversationId}/${userId}/${crypto.randomUUID()}-${safeName}`
  const { error } = await supabase.storage
    .from('chat-attachments')
    .upload(path, file, { contentType: file.type, cacheControl: '3600' })
  if (error) throw error
  return {
    path,
    name: file.name.slice(-255),
    mime: file.type,
    size: file.size,
    ...(await imageSize(file)),
  }
}

/** Adds the files that can be sent and explains why any others cannot. */
export function addFiles(current: File[], added: Iterable<File>): File[] {
  const files = [...added]
  const next = [...current, ...files.filter((file) => !fileProblem(file))]
  const problem =
    next.length > MAX_FILES
      ? `You can send up to ${MAX_FILES} files at once.`
      : files.map(fileProblem).find(Boolean)
  if (problem) toast.add({ title: problem, type: 'error' })
  return next.slice(0, MAX_FILES)
}
