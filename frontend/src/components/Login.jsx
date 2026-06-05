// frontend/src/components/Login.jsx
import { useState } from 'react'
import axios from 'axios'

function Login({ setToken }) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const url = isLogin 
        ? 'http://localhost:8000/api/login'
        : 'http://localhost:8000/api/register'
      
      const data = isLogin 
        ? { email, password }
        : { email, password, full_name: fullName }
      
      const response = await axios.post(url, data)
      setToken(response.data.access_token)
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '50px auto', padding: 30, border: '1px solid #ddd', borderRadius: 10, boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
      <h2 style={{ textAlign: 'center', marginBottom: 30, color: '#2e7d32' }}>🌿 Plant Doctor</h2>
      <h3 style={{ textAlign: 'center', marginBottom: 20 }}>{isLogin ? 'Login' : 'Create Account'}</h3>
      
      {error && <div style={{ background: '#ffebee', color: '#c62828', padding: 10, borderRadius: 5, marginBottom: 20 }}>{error}</div>}
      
      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            style={{ width: '100%', padding: 12, marginBottom: 15, border: '1px solid #ccc', borderRadius: 5, fontSize: 16 }}
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ width: '100%', padding: 12, marginBottom: 15, border: '1px solid #ccc', borderRadius: 5, fontSize: 16 }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ width: '100%', padding: 12, marginBottom: 20, border: '1px solid #ccc', borderRadius: 5, fontSize: 16 }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', padding: 12, background: '#2e7d32', color: 'white', border: 'none', borderRadius: 5, fontSize: 16, cursor: 'pointer' }}
        >
          {loading ? 'Please wait...' : (isLogin ? 'Login' : 'Register')}
        </button>
      </form>
      
      <p style={{ textAlign: 'center', marginTop: 20 }}>
        <button
          onClick={() => { setIsLogin(!isLogin); setError(''); setEmail(''); setPassword(''); setFullName('') }}
          style={{ background: 'none', border: 'none', color: '#2e7d32', cursor: 'pointer', textDecoration: 'underline' }}
        >
          {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
        </button>
      </p>
    </div>
  )
}

export default Login