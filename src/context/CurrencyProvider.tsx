import { useEffect, useState, type ReactNode } from 'react'
import { CURRENCIES, type CurrencyCode } from '../currency'
import { CurrencyContext } from './currencyContext'

const KEY = 'currency'

function load(): CurrencyCode {
  try {
    const raw = localStorage.getItem(KEY)
    const match = CURRENCIES.find((c) => c.code === raw)
    if (match) return match.code
  } catch {
    // storage unavailable, fall through to default
  }
  return 'usd'
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, currency)
    } catch {
      // ignore
    }
  }, [currency])

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  )
}