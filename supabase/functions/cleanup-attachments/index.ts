// Deletes uploaded files that no message refers to. Called weekly by cron.
import { adminClient, isAuthorized, json } from '../_shared/server.ts'

const BATCH = 100
const MAX_BATCHES = 50

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  if (!(await isAuthorized(req))) return json({ error: 'Unauthorized' }, 401)

  const db = adminClient()
  let removed = 0
  for (let i = 0; i < MAX_BATCHES; i++) {
    const { data: paths, error } = await db.rpc('list_orphaned_attachments', { p_limit: BATCH })
    if (error) {
      console.error('Could not list files', error)
      return json({ error: 'Could not list files', removed }, 500)
    }
    if (!paths.length) break

    // Through the Storage API, because deleting the database row would leave the file behind.
    const { data: deleted, error: removeError } = await db.storage
      .from('chat-attachments')
      .remove(paths)
    if (removeError || !deleted.length) {
      console.error('Could not remove files', removeError)
      return json({ error: 'Could not remove files', removed }, 500)
    }
    removed += deleted.length
  }
  return json({ removed })
})
