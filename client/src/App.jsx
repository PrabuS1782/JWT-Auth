import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import Login from './components/Login'
import Register from './components/Register'
import Home from './components/Home'
import ProtectedRoute from './ProtectedRoute'

export default function App() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  return (
    <div className="container">
      <div className="header">
        <div>
          <h2>JWT Auth Demo</h2>
          <div className="tag">Express + React + Axios + localStorage</div>
        </div>
        <div className="nav">
          {!token ? (
            <>
              <Link to="/">Login</Link>
              <Link to="/register">Register</Link>
            </>
          ) : (
            <>
              <Link to="/home">Home</Link>
              <button className="btn" onClick={logout}>Logout</button>
            </>
          )}
        </div>
      </div>

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={token ? '/home' : '/'} replace />} />
      </Routes>
    </div>
  )
}
