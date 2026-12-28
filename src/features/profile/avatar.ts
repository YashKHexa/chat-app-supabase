import { supabase } from '../../lib/supabase'

const MAX_SIZE = 512

/** Crops a picture to a square and shrinks it, so avatars stay small and quick. */
async function toAvatar(file: File): Promise<Blob> {
  const image = await createImageBitmap(file)
  const side = Math.min(image.width, image.height)
  const size = Math.min(side, MAX_SIZE)
  const left = (image.width - side) / 2
  const top = (image.height - side) / 2

  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  canvas.getContext('2d')!.drawImage(image, left, top, side, side, 0, 0, size, size)
  image.close()

  return new Promise((resolve, reject) => {
    const done = (blob: Blob | null) =>
      blob ? resolve(blob) : reject(new Error('Could not read the image'))
    canvas.toBlob(done, 'image/webp', 0.85)
  })
}

/** Uploads a picture into `folder`, saves its path, then removes the old one. */
export async function replaceAvatar(
  folder: string,
  file: File,
  oldPath: string | null,
  save: (path: string) => Promise<unknown>,
) {
  const picture = await toAvatar(file)
  const extension = picture.type.split('/')[1]
  const path = `${folder}/${crypto.randomUUID()}.${extension}`
  const bucket = supabase.storage.from('avatars')

  const { error } = await bucket.upload(path, picture, {
    contentType: picture.type,
    cacheControl: '31536000',
  })
  if (error) throw error
  await save(path)
  if (oldPath) await bucket.remove([oldPath])
}
