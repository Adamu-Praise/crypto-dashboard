export const CURRENCIES = [
  { code: 'usd', label: 'USD', locale: 'en-US' },
  { code: 'ngn', label: 'NGN', locale: 'en-NG' },
  { code: 'eur', label: 'EUR', locale: 'en-IE' },
  { code: 'gbp', label: 'GBP', locale: 'en-GB' },
] as const

export type CurrencyCode = (typeof CURRENCIES)[number]['code']

export function formatMoney(value: number, code: CurrencyCode, decimals?: number): string {
  const locale = CURRENCIES.find((c) => c.code === code)?.locale
  const max = decimals ?? (Math.abs(value) < 1 ? 6 : 2)
  const min = Math.min(2, max)
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code.toUpperCase(),
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  }).format(value)
}