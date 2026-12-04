import { useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'

const KEY = 'theme'

function load(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // storage unavailable, use default
  }
  return 'dark'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(load)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      // ignore
    }
  }, [theme])

  function toggle() {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }

  return { theme, toggle }
}