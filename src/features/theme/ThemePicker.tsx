import { Monitor, Moon, Sun } from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { setTheme, useTheme, type Theme } from './theme'

const options = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
]

export function ThemePicker() {
  const theme = useTheme()
  return (
    <ToggleGroup
      aria-label="Theme"
      variant="outline"
      className="w-full"
      value={[theme]}
      // Pressing the current choice again gives an empty list: keep the choice.
      onValueChange={([next]) => next && setTheme(next as Theme)}
    >
      {options.map(({ value, label, Icon }) => (
        <ToggleGroupItem key={value} value={value} className="flex-1">
          <Icon data-icon="inline-start" />
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
