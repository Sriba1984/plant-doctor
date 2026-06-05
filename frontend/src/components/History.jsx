// frontend/src/components/History.jsx
import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

function History({ token }) {
  const [diagnoses, setDiagnoses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      setDiagnoses(response.data)
    } catch (err) {
      setError('Failed to load history')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 50 }}>Loading your plant history...</div>
  }

  return (
    <div>
      <h2>📋 Your Diagnosis History</h2>
      
      {error && <div style={{ background: '#ffebee', color: '#c62828', padding: 10, borderRadius: 5, marginBottom: 20 }}>{error}</div>}
      
      {diagnoses.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 50, color: '#999' }}>
          <p>No diagnoses yet</p>
          <button onClick={() => navigate('/camera')} style={{ padding: '10px 20px', background: '#2e7d32', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}>
            Diagnose your first plant
          </button>
        </div>
      ) : (
        diagnoses.map((d) => (
          <div key={d.id} style={{ border: '1px solid #ddd', borderRadius: 10, padding: 15, marginBottom: 15, cursor: 'pointer' }} onClick={() => navigate('/diagnosis/' + d.id, { state: { diagnosis: d } })}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#2e7d32' }}>{d.disease_name}</h3>
              <span style={{ color: '#666', fontSize: 12 }}>{new Date(d.created_at).toLocaleDateString()}</span>
            </div>
            <p style={{ margin: '10px 0 0', color: '#666' }}>Confidence: {(d.confidence * 100).toFixed(1)}%</p>
          </div>
        ))
      )}
    </div>
  )
}

export default History