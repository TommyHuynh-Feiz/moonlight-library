import type { Theme } from '../lib/useTheme'
import { Icon } from './Icon'

/** Shows what you will get: the moon by day, the sun by night. */
export function ThemeButton({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const day = theme === 'light'
  return (
    <button className="theme-button" onClick={onToggle}>
      <Icon name={day ? 'moon' : 'sun'} />{day ? 'Night' : 'Day'}
    </button>
  )
}
