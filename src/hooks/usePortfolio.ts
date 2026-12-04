import { useEffect, useState } from 'react'
import type { Holding } from '../types'

const KEY = 'portfolio'

function isHolding(x: unknown): x is Holding {
  if (typeof x !== 'object' || x === null) return false
  const h = x as Record<string, unknown>
  return (
    typeof h.uid === 'string' &&
    typeof h.coinId === 'string' &&
    typeof h.amount === 'number' &&
    typeof h.buyPrice === 'number'
  )
}

function load(): Holding[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(isHolding) : []
  } catch {
    return []
  }
}

export function usePortfolio() {
  const [holdings, setHoldings] = useState<Holding[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(holdings))
    } catch {
      // storage unavailable, ignore
    }
  }, [holdings])

  function add(h: Omit<Holding, 'uid'>) {
    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    setHoldings((prev) => [...prev, { ...h, uid }])
  }

  function remove(uid: string) {
    setHoldings((prev) => prev.filter((h) => h.uid !== uid))
  }

  return { holdings, add, remove }
}