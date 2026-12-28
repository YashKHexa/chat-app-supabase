import { createClient } from 'npm:@supabase/supabase-js@2.121.0'

/** Client that bypasses row-level security. Never return its results to a caller unfiltered. */
export function adminClient() {
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS')
  const key = keys ? JSON.parse(keys).default : Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  return createClient(Deno.env.get('SUPABASE_URL')!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export function json(body: unknown, status = 200) {
  return Response.json(body, { status })
}

/**
 * These functions are called by the database, not by users. The caller proves itself with a
 * shared secret that only allows calling them, rather than a Supabase secret key.
 */
export async function isAuthorized(req: Request): Promise<boolean> {
  const expected = Deno.env.get('FUNCTION_SHARED_SECRET')
  const received = req.headers.get('x-function-secret')
  if (!expected || !received) return false
  const digest = async (value: string) =>
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))
  const [a, b] = await Promise.all([digest(expected), digest(received)])
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0
}
