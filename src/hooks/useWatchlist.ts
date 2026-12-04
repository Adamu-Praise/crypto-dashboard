import { useEffect, useState } from 'react'

const KEY = 'watchlist'

function load(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<string[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(watchlist))
    } catch {
      // storage unavailable, ignore
    }
  }, [watchlist])

  function toggle(id: string) {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  return { watchlist, toggle }
}