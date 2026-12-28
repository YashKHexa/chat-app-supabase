import { useSyncExternalStore } from 'react'

let text = ''
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

function show(next: string) {
  text = next
  listeners.forEach((listener) => listener())
}

/** Shows a short message at the bottom of the screen. */
export function toast(message: string) {
  clearTimeout(timer)
  show(message)
  timer = setTimeout(() => show(''), 5000)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useToast = () => useSyncExternalStore(subscribe, () => text)
