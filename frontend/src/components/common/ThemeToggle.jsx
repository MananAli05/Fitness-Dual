import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../utils/theme.js'

export default function ThemeToggle() {
  const [theme, setTheme] = useTheme()
  const isLight = theme === 'light'
  const Icon = isLight ? Moon : Sun

  return (
    <button
      type="button"
      onClick={() => setTheme(isLight ? 'dark' : 'light')}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      title={isLight ? 'Dark mode' : 'Light mode'}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-charcoal transition hover:border-white/25"
    >
      <Icon className="h-5 w-5" strokeWidth={1.8} />
    </button>
  )
}
