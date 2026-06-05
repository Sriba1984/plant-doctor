// frontend/src/components/Camera.jsx
import { useState, useRef } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

function Camera({ token }) {
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)
  const navigate = useNavigate()

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(file)
      setError('')
    }
  }

  const handleDiagnose = async () => {
    if (!image) {
      setError('Please select an image first')
      return
    }

    setLoading(true)
    setError('')

    const formData = new FormData()
    formData.append('file', image)

    console.log('Token being sent:', token) // Debug line

    try {
      const response = await axios.post('http://localhost:8000/api/diagnose', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      })
      console.log('Response:', response.data) // Debug line
      navigate(`/diagnosis/${response.data.id}`, { state: { diagnosis: response.data } })
    } catch (err) {
      console.error('Error:', err.response?.data || err.message) // Debug line
      setError(err.response?.data?.detail || 'Diagnosis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2>📸 Diagnose Your Plant</h2>
      <p>Take a clear photo of the sick leaves (close-up + whole plant works best)</p>
      
      <div style={{ border: '2px dashed #ccc', borderRadius: 10, padding: 20, textAlign: 'center', marginBottom: 20 }}>
        {preview ? (
          <img src={preview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 300, borderRadius: 10 }} />
        ) : (
          <div style={{ padding: 40, color: '#999' }}>
            📷 No image selected
          </div>
        )}
        
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          ref={fileInputRef}
          style={{ display: 'none' }}
          id="image-input"
        />
        <button 
          onClick={() => fileInputRef.current.click()}
          style={{ marginTop: 20, padding: '10px 20px', background: '#2e7d32', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}
        >
          📁 Select Photo
        </button>
      </div>
      
      {error && <div style={{ background: '#ffebee', color: '#c62828', padding: 10, borderRadius: 5, marginBottom: 20 }}>{error}</div>}
      
      <button
        onClick={handleDiagnose}
        disabled={loading || !image}
        style={{ width: '100%', padding: 15, background: '#2e7d32', color: 'white', border: 'none', borderRadius: 5, fontSize: 16, cursor: 'pointer', opacity: loading || !image ? 0.6 : 1 }}
      >
        {loading ? '🌿 Analyzing...' : '🔬 Diagnose Plant'}
      </button>
      
      {loading && (
        <div style={{ textAlign: 'center', marginTop: 20, color: '#2e7d32' }}>
          Analyzing your image... please wait (5-10 seconds)
        </div>
      )}
    </div>
  )
}

export default Camera