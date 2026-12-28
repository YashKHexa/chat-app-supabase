import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../../lib/supabase'

const LINK_SECONDS = 3600

/** A temporary link to a private file, renewed shortly before it expires. */
export function useFileUrl(path: string, downloadAs?: string) {
  return useQuery({
    queryKey: ['file', path, downloadAs],
    staleTime: (LINK_SECONDS - 600) * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from('chat-attachments')
        .createSignedUrl(path, LINK_SECONDS, { download: downloadAs })
      if (error) throw error
      return data.signedUrl
    },
  })
}
