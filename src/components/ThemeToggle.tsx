import { useTheme } from '../hooks/useTheme'

function ThemeToggle() {
  const { theme, toggle } = useTheme()

  return (
    <button
      className="theme-btn"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}

export default ThemeToggle