import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { refreshPush } from './push'

/** Starts the service worker and opens the right chat when a notification is clicked. */
export function useServiceWorker() {
  const navigate = useNavigate()

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').then(refreshPush).catch(console.error)

    const onMessage = ({ data }: MessageEvent) => {
      if (data?.type === 'open') void navigate(data.path)
    }
    navigator.serviceWorker.addEventListener('message', onMessage)
    return () => navigator.serviceWorker.removeEventListener('message', onMessage)
  }, [navigate])
}
