import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Coin } from '../types'
import { useWatchlist } from '../hooks/useWatchlist'
import { useCurrency } from '../hooks/useCurrency'
import { formatMoney } from '../currency'
import CurrencySelect from '../components/CurrencySelect'
import ThemeToggle from '../components/ThemeToggle'
import '../App.css'

type SortKey = 'name' | 'current_price' | 'price_change_percentage_24h' | 'market_cap'

function Home() {
  const [coins, setCoins] = useState<Coin[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('market_cap')
  const [sortAsc, setSortAsc] = useState(false)
  const [watchlistOnly, setWatchlistOnly] = useState(false)
  const { watchlist, toggle } = useWatchlist()
  const { currency } = useCurrency()

  useEffect(() => {
    let ignore = false

    async function fetchCoins() {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=50&page=1`
        )
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
        const data: Coin[] = await res.json()
        if (!ignore) setCoins(data)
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
  }, [currency])

  const visibleCoins = useMemo(() => {
    const q = search.trim().toLowerCase()
    const filtered = coins.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)
      const matchesWatchlist = !watchlistOnly || watchlist.includes(c.id)
      return matchesSearch && matchesWatchlist
    })
    return [...filtered].sort((a, b) => {
      const av = a[sortKey] ?? 0
      const bv = b[sortKey] ?? 0
      const result =
        typeof av === 'string' ? av.localeCompare(bv as string) : (av as number) - (bv as number)
      return sortAsc ? result : -result
    })
  }, [coins, search, sortKey, sortAsc, watchlist, watchlistOnly])

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortAsc(!sortAsc)
    } else {
      setSortKey(key)
      setSortAsc(key === 'name')
    }
  }

  function handleCurrencyChange() {
    setLoading(true)
    setError(null)
  }

  const arrow = (key: SortKey) => (sortKey === key ? (sortAsc ? '▲' : '▼') : '')

  if (loading) return <p className="status">Loading...</p>
  if (error) return <p className="status error">Error: {error}</p>

  return (
    <main className="container">
      <h1>Crypto Dashboard</h1>

      <div className="toolbar">
        <input
          className="search"
          type="text"
          placeholder="Search coins (e.g. bitcoin, eth)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <CurrencySelect onChange={handleCurrencyChange} />
        <ThemeToggle />
        <Link to="/portfolio" className="filter-btn">💼 Portfolio</Link>
        <button
          className={watchlistOnly ? 'filter-btn active' : 'filter-btn'}
          onClick={() => setWatchlistOnly(!watchlistOnly)}
        >
          ★ Watchlist
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('name')}>Coin {arrow('name')}</th>
              <th onClick={() => handleSort('current_price')}>Price {arrow('current_price')}</th>
              <th onClick={() => handleSort('price_change_percentage_24h')}>
                24h {arrow('price_change_percentage_24h')}
              </th>
              <th className="hide-mobile" onClick={() => handleSort('market_cap')}>
                Market Cap {arrow('market_cap')}
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleCoins.length === 0 && (
              <tr>
                <td colSpan={4} className="empty">
                  {watchlistOnly && watchlist.length === 0
                    ? 'Your watchlist is empty. Click the ☆ next to a coin to add it.'
                    : 'No coins found'}
                </td>
              </tr>
            )}
            {visibleCoins.map((coin) => (
              <tr key={coin.id}>
                <td className="coin">
                  <button
                    className="star"
                    onClick={() => toggle(coin.id)}
                    aria-label={
                      watchlist.includes(coin.id) ? 'Remove from watchlist' : 'Add to watchlist'
                    }
                  >
                    {watchlist.includes(coin.id) ? '★' : '☆'}
                  </button>
                  <img src={coin.image} alt={coin.name} width={24} height={24} />
                  <Link to={`/coin/${coin.id}`}>{coin.name}</Link>{' '}
                  <span>{coin.symbol.toUpperCase()}</span>
                </td>
                <td>{formatMoney(coin.current_price, currency)}</td>
                <td className={(coin.price_change_percentage_24h ?? 0) >= 0 ? 'up' : 'down'}>
                  {coin.price_change_percentage_24h?.toFixed(2) ?? '—'}%
                </td>
                <td className="hide-mobile">{formatMoney(coin.market_cap, currency, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}

export default Home