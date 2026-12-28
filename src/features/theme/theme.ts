import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark' | 'system'

// index.html reads the same key to set the theme before the first paint.
const key = 'theme'
const deviceDark = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()
let theme = readTheme()

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(key)
    return saved === 'light' || saved === 'dark' ? saved : 'system'
  } catch {
    return 'system' // The browser blocks storage.
  }
}

export function isDark() {
  return theme === 'system' ? deviceDark.matches : theme === 'dark'
}

function applyTheme() {
  const root = document.documentElement
  root.classList.toggle('dark', isDark())
  const background = getComputedStyle(root).getPropertyValue('--background')
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute('content', background))
  listeners.forEach((listener) => listener())
}

export function setTheme(next: Theme) {
  theme = next
  try {
    localStorage.setItem(key, next)
  } catch {
    // The choice lasts until the page closes.
  }
  applyTheme()
}

/** Applies the theme and keeps it in step with the device and other tabs. */
export function startTheme() {
  applyTheme()
  deviceDark.addEventListener('change', applyTheme)
  window.addEventListener('storage', () => {
    theme = readTheme()
    applyTheme()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTheme() {
  return useSyncExternalStore(subscribe, () => theme)
}
