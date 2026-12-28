import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { isDark } from '@/features/theme/theme'
import { loadTurnstile, siteKey, type Turnstile } from './turnstile'

export interface CaptchaHandle {
  /** Asks for a new token. Each one works once. */
  reset: () => void
}

interface Props {
  ref: Ref<CaptchaHandle>
  onToken: (token: string | undefined) => void
}

export function Captcha({ ref, onToken }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const widget = useRef<{ api: Turnstile; id: string }>(undefined)

  useImperativeHandle(ref, () => ({
    reset() {
      onToken(undefined)
      widget.current?.api.reset(widget.current.id)
    },
  }))

  useEffect(() => {
    if (!siteKey) return
    let unmounted = false
    loadTurnstile()
      .then((api) => {
        if (unmounted || !container.current) return
        const id = api.render(container.current, {
          sitekey: siteKey,
          theme: isDark() ? 'dark' : 'light',
          callback: onToken,
          'expired-callback': () => onToken(undefined),
          'error-callback': () => onToken(undefined),
        })
        widget.current = { api, id }
      })
      .catch(console.error)
    return () => {
      unmounted = true
      widget.current?.api.remove(widget.current.id)
      widget.current = undefined
    }
  }, [onToken])

  return siteKey ? <div ref={container} /> : null
}
