// Sends a web push notification for one new message. Called by the database after an insert.
import webpush from 'npm:web-push@3.6.7'
import { adminClient, isAuthorized, json } from '../_shared/server.ts'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  if (!(await isAuthorized(req))) return json({ error: 'Unauthorized' }, 401)

  const { message_id: messageId } = await req.json().catch(() => ({}))
  if (typeof messageId !== 'string' || !UUID.test(messageId)) {
    return json({ error: 'message_id must be a UUID' }, 400)
  }

  const db = adminClient()
  const { data: message, error } = await db
    .from('messages')
    .select(
      `id, conversation_id, sender_id, body, attachments, deleted_at,
       sender:profiles(display_name),
       conversation:conversations(type, title, conversation_members(user_id, muted))`,
    )
    .eq('id', messageId)
    .maybeSingle()
  if (error) {
    console.error('Could not load message', error)
    return json({ error: 'Could not load message' }, 500)
  }
  if (!message || message.deleted_at) return json({ sent: 0, removed: 0, failed: 0 })

  // deno-lint-ignore no-explicit-any
  const conversation = message.conversation as any
  // deno-lint-ignore no-explicit-any
  const senderName = (message.sender as any)?.display_name ?? 'Someone'
  const recipients = conversation.conversation_members
    .filter((m: { user_id: string; muted: boolean }) => !m.muted && m.user_id !== message.sender_id)
    .map((m: { user_id: string }) => m.user_id)

  const { data: subscriptions, error: subscriptionsError } = await db
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .in('user_id', recipients)
  if (subscriptionsError) {
    console.error('Could not load subscriptions', subscriptionsError)
    return json({ error: 'Could not load subscriptions' }, 500)
  }

  const text = message.body.trim()
  const payload = JSON.stringify({
    title: conversation.type === 'group' ? `${senderName} in ${conversation.title}` : senderName,
    body: text ? text.slice(0, 160) : 'Sent an attachment',
    conversationId: message.conversation_id,
  })

  const vapidDetails = {
    subject: Deno.env.get('VAPID_SUBJECT')!,
    publicKey: Deno.env.get('VAPID_PUBLIC_KEY')!,
    privateKey: Deno.env.get('VAPID_PRIVATE_KEY')!,
  }

  const expired: string[] = []
  let sent = 0
  let failed = 0
  await Promise.all(
    (subscriptions ?? []).map(async (s) => {
      try {
        const request = webpush.generateRequestDetails(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          payload,
          { vapidDetails, TTL: 24 * 60 * 60, urgency: 'high' },
        )
        const response = await fetch(request.endpoint, {
          method: 'POST',
          headers: request.headers as Record<string, string>,
          body: request.body,
          signal: AbortSignal.timeout(10_000),
        })
        await response.body?.cancel()
        if (response.ok) sent++
        else if (response.status === 404 || response.status === 410) expired.push(s.id)
        else {
          failed++
          console.error(`Push service answered ${response.status} for subscription ${s.id}`)
        }
      } catch (cause) {
        failed++
        console.error(`Push failed for subscription ${s.id}`, cause)
      }
    }),
  )

  if (expired.length) await db.from('push_subscriptions').delete().in('id', expired)
  return json({ sent, removed: expired.length, failed })
})
