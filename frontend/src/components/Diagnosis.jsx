// frontend/src/components/Diagnosis.jsx
import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import axios from 'axios'

function Diagnosis({ token }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { diagnosis } = location.state || {}
  const [feedback, setFeedback] = useState(null)
  const [feedbackSent, setFeedbackSent] = useState(false)

  if (!diagnosis) {
    return (
      <div>
        <h2>No diagnosis found</h2>
        <button onClick={() => navigate('/camera')}>Go back to diagnose</button>
      </div>
    )
  }

  const confidencePercent = (diagnosis.confidence * 100).toFixed(1)

  const sendFeedback = async (wasHelpful) => {
    if (feedbackSent) return
    
    try {
      await axios.post('http://localhost:8000/api/feedback', {
        diagnosis_id: diagnosis.id,
        was_helpful: wasHelpful,
        comment: ''
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      setFeedback(wasHelpful)
      setFeedbackSent(true)
    } catch (err) {
      console.error('Feedback error:', err)
    }
  }

  return (
    <div>
      <h2>🌿 Diagnosis Results</h2>
      
      <div style={{ background: '#e8f5e9', padding: 20, borderRadius: 10, marginBottom: 20 }}>
        <h3 style={{ color: '#2e7d32', marginTop: 0 }}>{diagnosis.disease_name}</h3>
        <p><strong>Confidence:</strong> {confidencePercent}%</p>
        <div style={{ background: '#fff', height: 10, borderRadius: 5, overflow: 'hidden' }}>
          <div style={{ width: `${confidencePercent}%`, background: '#4caf50', height: '100%' }}></div>
        </div>
      </div>
      
      <div style={{ marginBottom: 20 }}>
        <h3>🌱 Organic Treatment</h3>
        <p style={{ background: '#f5f5f5', padding: 15, borderRadius: 10 }}>{diagnosis.treatment_organic}</p>
      </div>
      
      <div style={{ marginBottom: 20 }}>
        <h3>⚗️ Chemical Treatment</h3>
        <p style={{ background: '#f5f5f5', padding: 15, borderRadius: 10 }}>{diagnosis.treatment_chemical}</p>
      </div>
      
      <div style={{ marginBottom: 20 }}>
        <h3>🛡️ Prevention Tips</h3>
        <p style={{ background: '#f5f5f5', padding: 15, borderRadius: 10 }}>{diagnosis.prevention_tips}</p>
      </div>
      
      {!feedbackSent && (
        <div style={{ marginTop: 30, paddingTop: 20, borderTop: '1px solid #ccc' }}>
          <p><strong>Was this diagnosis helpful?</strong></p>
          <div style={{ display: 'flex', gap: 15 }}>
            <button onClick={() => sendFeedback(true)} style={{ padding: '10px 20px', background: '#4caf50', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}>👍 Yes</button>
            <button onClick={() => sendFeedback(false)} style={{ padding: '10px 20px', background: '#f44336', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}>👎 No</button>
          </div>
        </div>
      )}
      
      {feedbackSent && (
        <div style={{ background: '#e8f5e9', padding: 15, borderRadius: 10, marginTop: 20 }}>
          Thank you for your feedback! It helps us improve.
        </div>
      )}
      
      <button onClick={() => navigate('/camera')} style={{ marginTop: 20, width: '100%', padding: 12, background: '#2e7d32', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}>
        🔍 Diagnose Another Plant
      </button>
    </div>
  )
}

export default Diagnosis