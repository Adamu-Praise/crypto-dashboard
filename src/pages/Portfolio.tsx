import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Coin } from '../types'
import { usePortfolio } from '../hooks/usePortfolio'
import { formatMoney } from '../currency'
import ThemeToggle from '../components/ThemeToggle'

const API_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1'

function Portfolio() {
  const [coins, setCoins] = useState<Coin[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { holdings, add, remove } = usePortfolio()

  const [coinId, setCoinId] = useState('')
  const [amount, setAmount] = useState('')
  const [buyPrice, setBuyPrice] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false

    async function fetchCoins() {
      try {
        const res = await fetch(API_URL)
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
        const data: Coin[] = await res.json()
        if (!ignore) {
          setCoins(data)
          setCoinId((prev) => prev || data[0]?.id || '')
        }
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : 'Something went wrong')
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    fetchCoins()

    return () => {
      ignore = true
    }
  }, [])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const amountNum = Number(amount)
    const priceNum = Number(buyPrice)

    if (!coinId) return setFormError('Pick a coin.')
    if (!Number.isFinite(amountNum) || amountNum <= 0)
      return setFormError('Amount must be greater than 0.')
    if (buyPrice === '' || !Number.isFinite(priceNum) || priceNum < 0)
      return setFormError('Enter the price you paid per coin (USD).')

    add({ coinId, amount: amountNum, buyPrice: priceNum })
    setAmount('')
    setBuyPrice('')
    setFormError(null)
  }

  const rows = holdings.map((h) => {
    const coin = coins.find((c) => c.id === h.coinId)
    const cost = h.amount * h.buyPrice
    const value = coin ? h.amount * coin.current_price : undefined
    return { holding: h, coin, cost, value }
  })

  // Totals only include holdings we have a live price for, so the numbers stay consistent
  const priced = rows.filter((r) => r.value !== undefined)
  const totalValue = priced.reduce((sum, r) => sum + (r.value ?? 0), 0)
  const totalCost = priced.reduce((sum, r) => sum + r.cost, 0)
  const gain = totalValue - totalCost
  const gainPct = totalCost > 0 ? (gain / totalCost) * 100 : null
  const gainClass = gain >= 0 ? 'up' : 'down'

  if (loading) return <p className="status">Loading...</p>
  if (error) return <p className="status error">Error: {error}</p>

  return (
    <main className="container">
      <div className="topbar">
        <Link to="/">← Back</Link>
        <ThemeToggle />
      </div>

      <h1>Portfolio</h1>

      <div className="stats">
        <div className="stat">
          <p className="stat-label">Total Value</p>
          <p className="stat-value">{formatMoney(totalValue, 'usd')}</p>
        </div>
        <div className="stat">
          <p className="stat-label">Total Invested</p>
          <p className="stat-value">{formatMoney(totalCost, 'usd')}</p>
        </div>
        <div className="stat">
          <p className="stat-label">Gain / Loss</p>
          <p className={`stat-value ${gainClass}`}>
            {gain >= 0 ? '+' : '-'}
            {formatMoney(Math.abs(gain), 'usd')}
            {gainPct !== null && ` (${gain >= 0 ? '+' : ''}${gainPct.toFixed(2)}%)`}
          </p>
        </div>
      </div>

      <form className="portfolio-form" onSubmit={handleSubmit}>
        <select value={coinId} onChange={(e) => setCoinId(e.target.value)}>
          {coins.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.symbol.toUpperCase()})
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          step="any"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <input
          type="number"
          min="0"
          step="any"
          placeholder="Buy price (USD)"
          value={buyPrice}
          onChange={(e) => setBuyPrice(e.target.value)}
        />
        <button type="submit" className="add-btn">Add</button>
      </form>
      {formError && <p className="form-error">{formError}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Coin</th>
              <th>Amount</th>
              <th className="hide-mobile">Buy Price</th>
              <th>Value</th>
              <th>Gain / Loss</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="empty">
                  No holdings yet. Add a coin above to start tracking.
                </td>
              </tr>
            )}
            {rows.map(({ holding, coin, cost, value }) => {
              const rowGain = value !== undefined ? value - cost : undefined
              return (
                <tr key={holding.uid}>
                  <td className="coin">
                    {coin && <img src={coin.image} alt={coin.name} width={24} height={24} />}
                    {coin ? coin.name : holding.coinId}
                  </td>
                  <td>{holding.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })}</td>
                  <td className="hide-mobile">{formatMoney(holding.buyPrice, 'usd')}</td>
                  <td>{value !== undefined ? formatMoney(value, 'usd') : '—'}</td>
                  <td
                    className={rowGain === undefined ? '' : rowGain >= 0 ? 'up' : 'down'}
                  >
                    {rowGain !== undefined
                      ? `${rowGain >= 0 ? '+' : '-'}${formatMoney(Math.abs(rowGain), 'usd')}`
                      : '—'}
                  </td>
                  <td>
                    <button
                      className="remove-btn"
                      onClick={() => remove(holding.uid)}
                      aria-label={`Remove ${coin?.name ?? holding.coinId}`}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </main>
  )
}

export default Portfolio