import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import CoinDetail from './pages/CoinDetail'
import Portfolio from './pages/Portfolio'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/coin/:id" element={<CoinDetail />} />
      <Route path="/portfolio" element={<Portfolio />} />
    </Routes>
  )
}

export default App