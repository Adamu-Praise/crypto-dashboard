import { createContext } from 'react'
import type { CurrencyCode } from '../currency'

export interface CurrencyContextValue {
  currency: CurrencyCode
  setCurrency: (code: CurrencyCode) => void
}

export const CurrencyContext = createContext<CurrencyContextValue | null>(null)