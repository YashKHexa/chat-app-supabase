import { useSkinTone } from 'frimousse'
import { IconButton } from '@/components/IconButton'
import { saveSkinTone } from './skinTone'

/** Steps through the skin tones. The choice is remembered on this device. */
export function SkinToneButton() {
  const [skinTone, setSkinTone, options] = useSkinTone('👋')
  const current = options.findIndex((option) => option.skinTone === skinTone)

  function pickNext() {
    const next = options[(current + 1) % options.length].skinTone
    setSkinTone(next)
    saveSkinTone(next)
  }

  return (
    <IconButton label="Change skin tone" size="icon-sm" className="text-xl" onClick={pickNext}>
      {options[current].emoji}
    </IconButton>
  )
}
