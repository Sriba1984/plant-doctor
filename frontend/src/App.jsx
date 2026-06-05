// frontend/src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Login from './components/Login'
import Camera from './components/Camera'
import Diagnosis from './components/Diagnosis'
import History from './components/History'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
  }, [token])

  if (!token) {
    return <Login setToken={setToken} />
  }

  return (
    <Router>
      <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: 600, margin: '0 auto', padding: 20 }}>
        <nav style={{ display: 'flex', gap: 20, marginBottom: 20, borderBottom: '1px solid #ccc', paddingBottom: 10 }}>
          <button onClick={() => window.location.href = '/camera'}>📸 Diagnose</button>
          <button onClick={() => window.location.href = '/history'}>📋 History</button>
          <button onClick={() => { setToken(null); window.location.href = '/' }}>🚪 Logout</button>
        </nav>
        <Routes>
          <Route path="/camera" element={<Camera token={token} />} />
          <Route path="/diagnosis/:id" element={<Diagnosis token={token} />} />
          <Route path="/history" element={<History token={token} />} />
          <Route path="/" element={<Navigate to="/camera" />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App