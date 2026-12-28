// Shows push notifications. It does not cache anything.

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

const findWindows = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true })

self.addEventListener('push', (event) => {
  const { title, body, conversationId } = event.data.json()
  const path = `/c/${conversationId}`
  event.waitUntil(
    (async () => {
      // Stay quiet if this chat is already on screen.
      const windows = await findWindows()
      if (windows.some((w) => w.focused && new URL(w.url).pathname === path)) return
      await self.registration.showNotification(title, {
        body,
        icon: '/icon-192.png',
        // One notification per chat: a new message replaces the previous one.
        tag: conversationId,
        renotify: true,
        data: { path },
      })
    })(),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const { path } = event.notification.data
  event.waitUntil(
    (async () => {
      const [open] = await findWindows()
      if (!open) return self.clients.openWindow(path)
      open.postMessage({ type: 'open', path })
      return open.focus()
    })(),
  )
})
