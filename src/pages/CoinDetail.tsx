import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { CoinDetails } from '../types'
import { useCurrency } from '../hooks/useCurrency'
import { formatMoney } from '../currency'
import CurrencySelect from '../components/CurrencySelect'
import ThemeToggle from '../components/ThemeToggle'

interface ChartPoint {
  time: number
  price: number
}

const RANGES = [
  { label: '1D', days: 1 },
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '1Y', days: 365 },
]

function CoinDetail() {
  const { id } = useParams()
  const { currency } = useCurrency()
  const [days, setDays] = useState(7)
  const [data, setData] = useState<ChartPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [details, setDetails] = useState<CoinDetails | null>(null)

  // Coin info and stats (all currencies come back in one response)
  useEffect(() => {
    let ignore = false

    async function fetchDetails() {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/${id}?localization=false&tickers=false&community_data=false&developer_data=false&sparkline=false`
        )
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
        const json: CoinDetails = await res.json()
        if (!ignore) setDetails(json)
      } catch (err) {
        console.error('Could not load coin details', err)
      }
    }

    fetchDetails()

    return () => {
      ignore = true
    }
  }, [id])

  // Chart data (refetched when the range or currency changes)
  useEffect(() => {
    let ignore = false

    async function fetchChart() {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=${currency}&days=${days}`
        )
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
        const json: { prices: [number, number][] } = await res.json()
        if (!ignore) {
          setData(json.prices.map(([time, price]) => ({ time, price })))
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Something went wrong')
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    fetchChart()

    return () => {
      ignore = true
    }
  }, [id, days, currency])

  function handleRangeChange(newDays: number) {
    if (newDays === days) return
    setLoading(true)
    setError(null)
    setDays(newDays)
  }

  function handleCurrencyChange() {
    setLoading(true)
    setError(null)
  }

  const formatTick = (t: number) =>
    days === 1
      ? new Date(t).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      : new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

  const md = details?.market_data

  // Not every coin has a value in every currency, so fall back to a dash
  const money = (values: Record<string, number> | undefined, decimals?: number) => {
    const v = values?.[currency]
    return v === undefined || v === null ? '—' : formatMoney(v, currency, decimals)
  }

  const stats = md
    ? [
        { label: 'Market Cap', value: money(md.market_cap, 0) },
        { label: '24h High', value: money(md.high_24h) },
        { label: '24h Low', value: money(md.low_24h) },
        { label: 'All-Time High', value: money(md.ath) },
        {
          label: 'Circulating Supply',
          value: md.circulating_supply?.toLocaleString() ?? '—',
        },
        {
          label: 'Total Supply',
          value: md.total_supply?.toLocaleString() ?? '—',
        },
      ]
    : []

  return (
    <main className="container">
      <div className="topbar">
      <Link to="/">← Back</Link>
      <div className="topbar-actions">
      <CurrencySelect onChange={handleCurrencyChange} />
      <ThemeToggle />
     </div>
</div>

      {details && md ? (
        <>
          <div className="coin-header">
            <img src={details.image.small} alt={details.name} width={40} height={40} />
            <h1>{details.name}</h1>
            <span>{details.symbol.toUpperCase()}</span>
          </div>
          <p className="price">{money(md.current_price)}</p>
        </>
      ) : (
        <h1>{id}</h1>
      )}

      <div className="ranges">
        {RANGES.map((r) => (
          <button
            key={r.label}
            className={r.days === days ? 'range active' : 'range'}
            onClick={() => handleRangeChange(r.days)}
          >
            {r.label}
          </button>
        ))}
      </div>

      {loading && <p className="status">Loading chart...</p>}
      {error && <p className="status error">Error: {error}</p>}

      {!loading && !error && (
        <ResponsiveContainer width="100%" height={350}>
  <LineChart data={data}>
    <CartesianGrid stroke="var(--row)" />
    <XAxis
      dataKey="time"
      type="number"
      domain={['dataMin', 'dataMax']}
      tickFormatter={formatTick}
      stroke="var(--muted)"
    />
    <YAxis
      domain={['auto', 'auto']}
      width={110}
      tickFormatter={(v: number) => formatMoney(v, currency, Math.abs(v) < 1 ? 6 : 0)}
      stroke="var(--muted)"
    />
    <Tooltip
      formatter={(value) => [formatMoney(Number(value), currency), 'Price']}
      labelFormatter={(label) => new Date(Number(label)).toLocaleString()}
      contentStyle={{
        background: 'var(--card)',
        color: 'var(--text)',
        border: '1px solid var(--border)',
        borderRadius: 8,
      }}
    />
    <Line type="monotone" dataKey="price" stroke="var(--accent)" dot={false} strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
      )}

      {stats.length > 0 && (
        <div className="stats">
          {stats.map((s) => (
            <div key={s.label} className="stat">
              <p className="stat-label">{s.label}</p>
              <p className="stat-value">{s.value}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}

export default CoinDetail