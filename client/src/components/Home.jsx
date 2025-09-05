import { useEffect, useState } from 'react'
import api from '../api'

export default function Home() {
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/api/products')
        setProducts(res.data.products)
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load products')
      }
    })()
  }, [])

  return (
    <div>
      <h3>Welcome{user?.name ? `, ${user.name}` : ''} 👋</h3>
      <p className="tag">Here are your products (protected API)</p>
      {error && <div className="error">{error}</div>}
      <div className="grid">
        {products.map(p => (
          <div className="card" key={p.id}>
            <h4>{p.name}</h4>
            <p className="tag">{p.description}</p>
            <div className="price">₹{p.price}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
