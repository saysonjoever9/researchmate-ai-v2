import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return <button className="btn px-2.5" aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`} onClick={toggle}>
    {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
  </button>
}
