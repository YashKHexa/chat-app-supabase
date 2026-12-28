import { supabase } from '../../lib/supabase'

const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY

export type PushState = 'unsupported' | 'blocked' | 'on' | 'off'

const supported = () =>
  !!publicKey && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

async function currentSubscription() {
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

export async function getPushState(): Promise<PushState> {
  if (!supported()) return 'unsupported'
  if (Notification.permission === 'denied') return 'blocked'
  return (await currentSubscription()) ? 'on' : 'off'
}

async function save(subscription: PushSubscription) {
  const { endpoint, keys } = subscription.toJSON()
  const { error } = await supabase.rpc('save_push_subscription', {
    p_endpoint: endpoint!,
    p_p256dh: keys!.p256dh,
    p_auth: keys!.auth,
  })
  if (error) throw error
}

/** Must be called from a click, or browsers refuse to ask for permission. */
export async function enablePush() {
  if ((await Notification.requestPermission()) !== 'granted') return
  const registration = await navigator.serviceWorker.ready
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: publicKey,
  })
  try {
    await save(subscription)
  } catch (error) {
    await subscription.unsubscribe()
    throw error
  }
}

export async function disablePush() {
  const subscription = supported() ? await currentSubscription() : null
  if (!subscription) return
  await supabase.from('push_subscriptions').delete().eq('endpoint', subscription.endpoint)
  await subscription.unsubscribe()
}

/** Browsers can replace a subscription at any time, so save the current one on every start. */
export async function refreshPush() {
  if (!supported() || Notification.permission !== 'granted') return
  const subscription = await currentSubscription()
  if (subscription) await save(subscription)
}
