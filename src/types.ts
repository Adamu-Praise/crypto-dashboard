export interface Coin {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  market_cap: number
  price_change_percentage_24h: number | null
}
export interface CoinDetails {
  name: string
  symbol: string
  image: { small: string }
  market_data: {
    current_price: { usd: number }
    market_cap: { usd: number }
    high_24h: { usd: number }
    low_24h: { usd: number }
    ath: { usd: number }
    circulating_supply: number | null
    total_supply: number | null
  }
}