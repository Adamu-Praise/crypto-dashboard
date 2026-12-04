import { useEffect, useMemo, useState } from 'react'
import { useWatchlist } from '../hooks/useWatchlist'
import type { Coin } from '../types'
import '../App.css'
import { Link } from 'react-router-dom'

type SortKey = 'name' | 'current_price' | 'price_change_percentage_24h' | 'market_cap'

const API_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1'

function Home() {
  const [coins, setCoins] = useState<Coin[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('market_cap')
  const [sortAsc, setSortAsc] = useState(false)
  const { watchlist, toggle } = useWatchlist()

  useEffect(() => {
    async function fetchCoins() {
      try {
        const res = await fetch(API_URL)
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
        const data: Coin[] = await res.json()
        setCoins(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong')
      } finally {
        setLoading(false)
      }
    }
    fetchCoins()
  }, [])

  const visibleCoins = useMemo(() => {
    const q = search.trim().toLowerCase()
    const filtered = coins.filter(
      (c) => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)
    )
    return [...filtered].sort((a, b) => {
      const av = a[sortKey] ?? 0
      const bv = b[sortKey] ?? 0
      const result =
        typeof av === 'string' ? av.localeCompare(bv as string) : (av as number) - (bv as number)
      return sortAsc ? result : -result
    })
  }, [coins, search, sortKey, sortAsc])

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortAsc(!sortAsc)
    } else {
      setSortKey(key)
      setSortAsc(key === 'name')
    }
  }

  const arrow = (key: SortKey) => (sortKey === key ? (sortAsc ? '▲' : '▼') : '')

  if (loading) return <p className="status">Loading...</p>
  if (error) return <p className="status error">Error: {error}</p>

  return (
    <main className="container">
      <h1>Crypto Dashboard</h1>

      <input
        className="search"
        type="text"
        placeholder="Search coins (e.g. bitcoin, eth)..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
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
          <td colSpan={4} className="empty">No coins found</td>
        </tr>
      )}
      {visibleCoins.map((coin) => (
        <tr key={coin.id}>
          <td className="coin">
          <button
          className="star"
          onClick={() => toggle(coin.id)}
          aria-label={watchlist.includes(coin.id) ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          {watchlist.includes(coin.id) ? '★' : '☆'}
          </button>
          <img src={coin.image} alt={coin.name} width={24} height={24} />
          <Link to={`/coin/${coin.id}`}>{coin.name}</Link> <span>{coin.symbol.toUpperCase()}</span>
          </td>
          <td>${coin.current_price.toLocaleString()}</td>
          <td className={(coin.price_change_percentage_24h ?? 0) >= 0 ? 'up' : 'down'}>
            {coin.price_change_percentage_24h?.toFixed(2) ?? '—'}%
          </td>
          <td className="hide-mobile">${coin.market_cap.toLocaleString()}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>s
      
    </main>
  )
}

export default Home