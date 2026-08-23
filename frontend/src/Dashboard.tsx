import { useState, useRef, useEffect } from 'react'
import './index.css'
import type { CustomUser } from './App'

interface DashboardProps {
  onLogout: () => void
}

interface Message {
  id: string
  text: string
  sender: 'user' | 'bot'
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [asking, setAsking] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setUploadMessage('')
    
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const response = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      })
      
      if (!response.ok) throw new Error('Upload failed')
      
      const data = await response.json()
      setUploadMessage(data.message || 'File uploaded successfully!')
      setFile(null)
    } catch (error) {
      setUploadMessage('Error uploading file.')
      console.error(error)
    } finally {
      setUploading(false)
    }
  }

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim()) return

    const userMessage: Message = { id: Date.now().toString(), text: question, sender: 'user' }
    setMessages(prev => [...prev, userMessage])
    setQuestion('')
    setAsking(true)
    
    try {
      const response = await fetch('http://localhost:8000/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: userMessage.text }),
      })
      
      if (!response.ok) throw new Error('Failed to fetch answer')
      
      const data = await response.json()
      const botMessage: Message = { id: Date.now().toString(), text: data.answer, sender: 'bot' }
      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      console.error(error)
      const errorMessage: Message = { id: Date.now().toString(), text: 'Error connecting to the AI. Is the backend running?', sender: 'bot' }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setAsking(false)
    }
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div className="logo-icon" style={{ fontSize: '2rem' }}>📚 RetrievAI Dashboard</div>
        <button 
          onClick={onLogout} 
          className="btn-outline"
        >
          Log out
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* Upload Section */}
        <div className="auth-container" style={{ maxWidth: '100%', alignSelf: 'start', padding: '2rem' }}>
          <h3>Upload Document</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
            Upload a PDF to start asking questions.
          </p>
          
          <input 
            type="file" 
            accept=".pdf" 
            onChange={handleFileChange}
            style={{ marginBottom: '1rem', display: 'block', width: '100%' }}
          />
          
          <button 
            className="submit-btn" 
            onClick={handleUpload}
            disabled={!file || uploading}
            style={{ opacity: (!file || uploading) ? 0.7 : 1, cursor: (!file || uploading) ? 'not-allowed' : 'pointer' }}
          >
            {uploading ? 'Uploading...' : 'Upload PDF'}
          </button>

          {uploadMessage && (
            <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: uploadMessage.includes('Error') ? '#fee2e2' : '#dcfce7', color: uploadMessage.includes('Error') ? '#991b1b' : '#166534', borderRadius: '4px' }}>
              {uploadMessage}
            </div>
          )}
        </div>

        {/* Conversation Section */}
        <div className="auth-container" style={{ maxWidth: '100%', display: 'flex', flexDirection: 'column', height: '600px', padding: '2rem' }}>
          <h3>Ask Questions</h3>
          
          <div style={{ flex: 1, overflowY: 'auto', marginBottom: '1rem', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            {messages.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '4rem' }}>
                No messages yet. Upload a document and start asking!
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} style={{ 
                  marginBottom: '1rem',
                  display: 'flex',
                  justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                }}>
                  <div style={{
                    maxWidth: '80%',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    backgroundColor: msg.sender === 'user' ? 'var(--primary-red)' : 'white',
                    color: msg.sender === 'user' ? 'white' : 'var(--text-main)',
                    border: msg.sender === 'user' ? 'none' : '1px solid #e2e8f0',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                  }}>
                    {msg.text}
                  </div>
                </div>
              ))
            )}
            {asking && (
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '1rem' }}>
                <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: 'white', border: '1px solid #e2e8f0', color: 'var(--text-muted)' }}>
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleAsk} style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about the document..."
              style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}
              disabled={asking}
            />
            <button 
              type="submit" 
              className="submit-btn" 
              style={{ width: 'auto', padding: '0 1.5rem', opacity: asking ? 0.7 : 1 }}
              disabled={asking}
            >
              Send
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
