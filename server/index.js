import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
const PORT = process.env.PORT || 3001
const UPSTREAM = 'https://api.coingecko.com/api/v3'
const TTL_MS = 60 * 1000 // how long a cached response stays fresh
const MAX_ENTRIES = 500 // stops the cache growing forever

// Only these CoinGecko paths can be requested through us
const ALLOWED = [
  /^\/coins\/markets$/,
  /^\/coins\/[a-z0-9-]+$/,
  /^\/coins\/[a-z0-9-]+\/market_chart$/,
]

const cache = new Map() // key -> { body, expires }

app.use('/api', async (req, res) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const url = new URL(req.url, 'http://localhost')
  if (!ALLOWED.some((re) => re.test(url.pathname))) {
    return res.status(404).json({ error: 'Not found' })
  }

  const key = url.pathname + url.search
  const hit = cache.get(key)

  // 1. Fresh cache hit: no CoinGecko call at all
  if (hit && hit.expires > Date.now()) {
    res.set('X-Cache', 'HIT')
    return res.type('json').send(hit.body)
  }

  // 2. Cache miss or expired: ask CoinGecko
  let status = 502
  try {
    const upstream = await fetch(UPSTREAM + key, {
      signal: AbortSignal.timeout(10_000),
    })

    if (upstream.ok) {
      const body = await upstream.text()
      cache.set(key, { body, expires: Date.now() + TTL_MS })
      if (cache.size > MAX_ENTRIES) {
        cache.delete(cache.keys().next().value) // drop the oldest entry
      }
      res.set('X-Cache', 'MISS')
      return res.type('json').send(body)
    }

    console.error(`CoinGecko responded ${upstream.status} for ${key}`)
    if (upstream.status === 404 || upstream.status === 429) status = upstream.status
  } catch (err) {
    console.error('Upstream request failed:', err.message)
  }

  // 3. CoinGecko failed: an old cached copy beats an error page
  if (hit) {
    res.set('X-Cache', 'STALE')
    return res.type('json').send(hit.body)
  }

  res.status(status).json({ error: 'Could not load data from CoinGecko' })
})

// Serve the built React app (created by `npm run build`)
const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')

app.use(express.static(DIST))

// Any other GET request gets index.html, so React Router can handle
// URLs like /coin/bitcoin and /portfolio when someone refreshes or shares them
app.use((req, res, next) => {
  if (req.method !== 'GET') return next()
  res.sendFile(path.join(DIST, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})