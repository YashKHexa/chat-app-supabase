import type { SkinTone } from 'frimousse'

const key = 'skin-tone'

export function readSkinTone(): SkinTone {
  try {
    return (localStorage.getItem(key) as SkinTone | null) ?? 'none'
  } catch {
    return 'none' // The browser blocks storage.
  }
}

export function saveSkinTone(skinTone: SkinTone) {
  try {
    localStorage.setItem(key, skinTone)
  } catch {
    // The choice lasts until the picker closes.
  }
}
