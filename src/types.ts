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
    current_price: Record<string, number>
    market_cap: Record<string, number>
    high_24h: Record<string, number>
    low_24h: Record<string, number>
    ath: Record<string, number>
    circulating_supply: number | null
    total_supply: number | null
  }
}

export interface Holding {
  uid: string
  coinId: string
  amount: number
  buyPrice: number
}