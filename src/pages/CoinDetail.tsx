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
  const [days, setDays] = useState(7)
  const [data, setData] = useState<ChartPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [details, setDetails] = useState<CoinDetails | null>(null)

  // Coin info and stats (fetched once per coin)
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

  // Chart data (refetched when the range changes)
  useEffect(() => {
    let ignore = false

    async function fetchChart() {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=${days}`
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
  }, [id, days])

  function handleRangeChange(newDays: number) {
    if (newDays === days) return
    setLoading(true)
    setError(null)
    setDays(newDays)
  }

  const formatTick = (t: number) =>
    days === 1
      ? new Date(t).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      : new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

  const money = (n: number) => `$${n.toLocaleString()}`

  const stats = details
    ? [
        { label: 'Market Cap', value: money(details.market_data.market_cap.usd) },
        { label: '24h High', value: money(details.market_data.high_24h.usd) },
        { label: '24h Low', value: money(details.market_data.low_24h.usd) },
        { label: 'All-Time High', value: money(details.market_data.ath.usd) },
        {
          label: 'Circulating Supply',
          value: details.market_data.circulating_supply?.toLocaleString() ?? '—',
        },
        {
          label: 'Total Supply',
          value: details.market_data.total_supply?.toLocaleString() ?? '—',
        },
      ]
    : []

  return (
    <main className="container">
      <Link to="/">← Back</Link>

      {details ? (
        <>
          <div className="coin-header">
            <img src={details.image.small} alt={details.name} width={40} height={40} />
            <h1>{details.name}</h1>
            <span>{details.symbol.toUpperCase()}</span>
          </div>
          <p className="price">{money(details.market_data.current_price.usd)}</p>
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
            <CartesianGrid stroke="#1e293b" />
            <XAxis
              dataKey="time"
              type="number"
              domain={['dataMin', 'dataMax']}
              tickFormatter={formatTick}
              stroke="#94a3b8"
            />
            <YAxis
              domain={['auto', 'auto']}
              width={80}
              tickFormatter={(v: number) => `$${v.toLocaleString()}`}
              stroke="#94a3b8"
            />
            <Tooltip
              formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Price']}
              labelFormatter={(label) => new Date(Number(label)).toLocaleString()}
              contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }}
            />
            <Line type="monotone" dataKey="price" stroke="#38bdf8" dot={false} strokeWidth={2} />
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