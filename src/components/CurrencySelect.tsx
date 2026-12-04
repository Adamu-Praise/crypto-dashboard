import { CURRENCIES, type CurrencyCode } from '../currency'
import { useCurrency } from '../hooks/useCurrency'

interface Props {
  onChange?: (code: CurrencyCode) => void
}

function CurrencySelect({ onChange }: Props) {
  const { currency, setCurrency } = useCurrency()

  return (
    <select
      className="currency-select"
      value={currency}
      onChange={(e) => {
        const code = e.target.value as CurrencyCode
        if (code === currency) return
        onChange?.(code)
        setCurrency(code)
      }}
    >
      {CURRENCIES.map((c) => (
        <option key={c.code} value={c.code}>
          {c.label}
        </option>
      ))}
    </select>
  )
}

export default CurrencySelect
