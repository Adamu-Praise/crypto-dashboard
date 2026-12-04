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

  return (
    <main className="container">
      <Link to="/">← Back</Link>
      <h1>{id}</h1>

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
    </main>
  )
}

export default CoinDetail