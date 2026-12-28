/** Cloudflare Turnstile. Off unless VITE_TURNSTILE_SITE_KEY is set. */
export const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY
export const captchaEnabled = !!siteKey

export interface Turnstile {
  render(element: HTMLElement, options: Record<string, unknown>): string
  reset(id: string): void
  remove(id: string): void
}

let loading: Promise<Turnstile> | undefined

export function loadTurnstile() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.onload = () => resolve((window as unknown as { turnstile: Turnstile }).turnstile)
    script.onerror = () => {
      loading = undefined
      reject(new Error('Turnstile could not load'))
    }
    document.head.append(script)
  })
  return loading
}
