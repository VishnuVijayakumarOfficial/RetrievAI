import { useState, useRef, useEffect } from 'react'
import { 
  Home, Folder, History, Star, 
  UploadCloud, FileText, X, Trash2, 
  Copy, FileText as FileTextIcon, 
  List, MessageSquare, ChevronDown, Search, Plus,
  MoreVertical, Check
} from 'lucide-react'
import gsap from 'gsap'
import type { CustomUser } from './App'
import loadingPaperImg from './assets/lodingpaper.png'
import loginImg from './assets/login.png'
import retrievAILogo from './assets/RetrievAI_logo.png'
import './Dashboard.css'

interface DashboardProps {
  onLogout: () => void
  user: CustomUser
}

interface Message {
  id: string
  text: string
  sender: 'user' | 'bot'
  timestamp: string
  sources?: number
  sourcePage?: number
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function Dashboard({ onLogout, user }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [showDropdown, setShowDropdown] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [recentDocs, setRecentDocs] = useState<any[]>([])
  const [activeDocMenu, setActiveDocMenu] = useState<number | null>(null)
  const [activeDoc, setActiveDoc] = useState<any>(null)
  const [isDocDropdownOpen, setIsDocDropdownOpen] = useState(false)
  const [flyAnimation, setFlyAnimation] = useState(false)
  
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [asking, setAsking] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [docToDelete, setDocToDelete] = useState<number | null>(null)
  
  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage(null)
    }, 3000)
  }
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const floatingRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const switchDocument = (doc: any) => {
    setActiveDoc(doc)
    const stored = localStorage.getItem(`chat_history_${user.id}`)
    const history = stored ? JSON.parse(stored) : {}
    setMessages(history[doc.id] || [])
  }

  useEffect(() => {
    if (activeDoc && messages.length > 0) {
      const stored = localStorage.getItem(`chat_history_${user.id}`)
      const history = stored ? JSON.parse(stored) : {}
      history[activeDoc.id] = messages
      localStorage.setItem(`chat_history_${user.id}`, JSON.stringify(history))
    }
  }, [messages, activeDoc, user.id])

  const handleDeleteDoc = (docId: number) => {
    setDocToDelete(docId)
    setActiveDocMenu(null)
  }

  const confirmDeleteDoc = async () => {
    if (docToDelete === null) return;
    const docId = docToDelete;
    
    try {
      const res = await fetch(`${API_URL}/documents/${docId}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        if (activeDoc && activeDoc.id === docId) {
          setActiveDoc(null)
          setMessages([])
        }
        const stored = localStorage.getItem(`chat_history_${user.id}`)
        if (stored) {
          const history = JSON.parse(stored)
          delete history[docId]
          localStorage.setItem(`chat_history_${user.id}`, JSON.stringify(history))
        }
        fetchDocuments()
      }
    } catch (e) {
      console.error(e)
      showToast('Error deleting document.')
    }
    setDocToDelete(null)
  }

  const cancelDeleteDoc = () => {
    setDocToDelete(null)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0])
    }
  }

  const fetchDocuments = async (newDocId?: number) => {
    try {
      const res = await fetch(`${API_URL}/documents/${user.id}`)
      if (res.ok) {
        const data = await res.json()
        setRecentDocs(data.documents)
        if (data.documents.length > 0) {
          if (newDocId) {
            const uploadedDoc = data.documents.find((d: any) => d.id === newDocId)
            if (uploadedDoc) switchDocument(uploadedDoc)
          } else if (!activeDoc) {
            switchDocument(data.documents[0])
          }
        }
      }
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    
    const formData = new FormData()
    formData.append('file', file)
    formData.append('user_id', user.id)
    
    try {
      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: formData,
      })
      
      if (!response.ok) throw new Error('Upload failed')
      const data = await response.json()
      
      const loaderEl = document.querySelector('.upload-loading-container')
      const chatEl = document.querySelector('.input-box')
      let startRect: DOMRect | undefined
      let endRect: DOMRect | undefined
      
      if (loaderEl && chatEl) {
        startRect = loaderEl.getBoundingClientRect()
        endRect = chatEl.getBoundingClientRect()
      }
      
      setUploading(false)
      
      if (startRect && endRect) {
        setFlyAnimation(true)
        setTimeout(() => {
          const chatArea = document.querySelector('.chat-messages')
          const chatRect = chatArea?.getBoundingClientRect()
          
          if (floatingRef.current && startRect && endRect && chatRect) {
            const tl = gsap.timeline({
              onComplete: () => {
                setFlyAnimation(false)
                setFile(null)
                fetchDocuments(data.doc_id)
                const now = new Date()
                const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                setMessages([{ id: Date.now().toString(), text: "I've analyzed your document. What would you like to know?", sender: 'bot', timestamp: timeString }])
              }
            })
            
            // 1. Fly from upload box to center of chat area
            tl.fromTo(floatingRef.current, 
              { 
                x: startRect.left + startRect.width / 2 - 40, 
                y: startRect.top + startRect.height / 2 - 40, 
                scale: 1, opacity: 1 
              },
              { 
                x: chatRect.left + chatRect.width / 2 - 40, 
                y: chatRect.top + chatRect.height / 2 - 40, 
                scale: 1.5, 
                duration: 0.8, 
                ease: "power2.out"
              }
            )
            
            // 2. Stay in the center as an "overall loader" for a brief moment
            tl.to(floatingRef.current, {
              duration: 1.2,
              rotation: "+=360",
              ease: "linear"
            })
            
            // 3. Drop down to the chat box bottom
            tl.to(floatingRef.current, {
              x: endRect.left + endRect.width / 2 - 40, 
              y: endRect.top + endRect.height / 2 - 40, 
              scale: 0.1, 
              opacity: 0, 
              duration: 0.8, 
              ease: "power2.in"
            })
          } else {
            setFlyAnimation(false)
            setFile(null)
            fetchDocuments(data.doc_id)
          }
        }, 50)
      } else {
        setFile(null)
        fetchDocuments(data.doc_id)
      }

    } catch (error) {
      showToast('Error uploading file.')
      console.error(error)
      setUploading(false)
    }
  }

  const handleAsk = async (e?: React.FormEvent, presetQ?: string) => {
    if (e) e.preventDefault()
    
    const q = presetQ || question
    if (!q.trim()) return

    const now = new Date()
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

    const userMsg: Message = {
      id: Date.now().toString(),
      text: q,
      sender: 'user',
      timestamp: timeString
    }

    setMessages(prev => [...prev, userMsg])
    setQuestion('')
    setAsking(true)

    try {
      const response = await fetch(`${API_URL}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          question: q, 
          user_id: user.id,
          document_id: activeDoc ? activeDoc.id : undefined 
        }),
      })
      
      if (!response.ok) throw new Error('API Error')
      
      const data = await response.json()
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: data.answer,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      
      setMessages(prev => [...prev, botMsg])
    } catch (error) {
      console.error(error)
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I encountered an error while trying to answer that.',
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setAsking(false)
    }
  }

  const clearChat = () => {
    setMessages([])
  }

  return (
    <div className="dashboard-layout">
      {toastMessage && (
        <div className="toast-notification">
          {toastMessage}
        </div>
      )}

      {docToDelete !== null && (
        <div className="confirm-modal-overlay">
          <div className="confirm-modal">
            <h3>Delete Document</h3>
            <p>Are you sure you want to delete this document? This action cannot be undone.</p>
            <div className="confirm-modal-actions">
              <button className="btn-cancel" onClick={cancelDeleteDoc}>Cancel</button>
              <button className="btn-confirm" onClick={confirmDeleteDoc}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {flyAnimation && (
        <div ref={floatingRef} style={{ position: 'fixed', top: 0, left: 0, zIndex: 9999, width: '80px', height: '80px' }}>
          <div className="paper-spinner">
            <img src={loadingPaperImg} alt="Loading..." className="paper-img-1" />
            <img src={loadingPaperImg} alt="Loading..." className="paper-img-2" />
          </div>
        </div>
      )}
      
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <img src={retrievAILogo} alt="RetrievAI Logo" style={{ height: '40px', objectFit: 'contain' }} />
        </div>

        <nav className="nav-menu">
          <button className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}><Home size={20} /> Dashboard</button>
          <button className={`nav-item ${activeTab === 'documents' ? 'active' : ''}`} onClick={() => setActiveTab('documents')}><Folder size={20} /> My Documents</button>
          <button className={`nav-item ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
            <History size={20} />
            Chat History
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="assistant-card">
            <div className="robot-avatar" style={{background: 'none'}}>
              <img src={loginImg} alt="AI Bot" style={{ width: '48px', height: '48px', objectFit: 'contain' }} />
            </div>
            <h4 className="animated-brand">
              {"RetrievAI".split('').map((char, index) => (
                <span 
                  key={index} 
                  className="brand-letter" 
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {char}
                </span>
              ))}
            </h4>
            <p>AI Research Assistant</p>
          </div>
        </div>
      </aside>

      <div className="main-content-wrapper">
        {/* Top Header */}
        <header className="top-header">
          <div className="header-center">
            {/* Search bar removed as per user request */}
          </div>
          
          <div className="header-actions">
            <div style={{ position: 'relative' }}>
              <div 
                className="user-dropdown" 
                onClick={() => setShowDropdown(!showDropdown)} 
                style={{cursor: 'pointer'}}
              >
                <div className="user-avatar">{user.username.charAt(0).toUpperCase()}</div>
                <span className="user-name">{user.full_name || user.username}</span>
                <ChevronDown size={16} />
              </div>
              {showDropdown && (
                <div className="dropdown-menu">
                  <button onClick={onLogout} className="logout-btn">
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="content-area">
          {activeTab === 'dashboard' && (
            <div className="dashboard-grid">
                          {/* Right Panel (Chat) moved to Left */}
              <div className="right-panel">
                <div className="chat-card">
                  <div className="chat-header">
                    <div className="chat-title">
                      <div className="chat-icon-wrapper-small">
                        🤖
                      </div>
                      <h3>AI Assistant</h3>
                    </div>
                    <div className="chat-header-actions">

                      <button className="btn-clear" onClick={clearChat}>
                        <Trash2 size={14} /> Clear Chat
                      </button>
                    </div>
                  </div>

                  {recentDocs.length > 0 && (
                    <div className="active-doc-banner">
                      <div className="doc-banner-icon"><FileText size={14} color="#f41b35" /></div>
                      <div className="custom-doc-dropdown-container">
                        <div 
                          className="custom-doc-dropdown-selected"
                          onClick={() => setIsDocDropdownOpen(!isDocDropdownOpen)}
                        >
                          <span style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
                            {activeDoc?.name || 'Select a document'}
                          </span>
                          <ChevronDown size={14} color="#f41b35" style={{marginLeft: '4px', flexShrink: 0}} />
                        </div>
                        {isDocDropdownOpen && (
                          <div className="custom-doc-dropdown-menu">
                            {recentDocs.length === 0 && <div className="custom-doc-dropdown-item disabled">No documents uploaded</div>}
                            {recentDocs.map(doc => (
                              <div 
                                key={doc.id} 
                                className={`custom-doc-dropdown-item ${activeDoc?.id === doc.id ? 'active' : ''}`}
                                onClick={() => {
                                  switchDocument(doc);
                                  setIsDocDropdownOpen(false);
                                }}
                              >
                                {doc.name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <span className="doc-banner-meta">• Indexed</span>
                    </div>
                  )}

                  <div className="chat-messages">
                    {messages.length === 0 ? (
                      <div className="empty-chat">
                        <div className="ai-greeting">
                          <div className="ai-avatar">R</div>
                          <div className="ai-bubble">
                            Hello! How can I help you with your document today?
                          </div>
                        </div>
                      </div>
                    ) : (
                      messages.map(msg => (
                        <div key={msg.id} className={`message-row ${msg.sender}`}>
                          {msg.sender === 'bot' && (
                            <div className="ai-avatar-wrapper">
                              <div className="ai-avatar">R</div>
                            </div>
                          )}
                          <div className="message-content">
                            <div className={`message-bubble ${msg.sender}`}>
                              {msg.text}
                            </div>
                            
                            {msg.sender === 'bot' && (msg.sources || msg.sourcePage) && (
                              <div className="source-info">
                                {msg.sources && <strong>Sources ({msg.sources}) <ChevronDown size={12} /></strong>}
                                {msg.sourcePage && <span><strong>Source:</strong> Page {msg.sourcePage} <ExternalLinkIcon /></span>}
                              </div>
                            )}

                            <div className="message-meta">
                              {msg.sender === 'bot' ? (
                                <>
                                  <span className="time">{msg.timestamp}</span>
                                  <div className="message-actions">
                                    <button 
                                      onClick={() => navigator.clipboard.writeText(msg.text)} 
                                      title="Copy message"
                                    >
                                      <Copy size={14} />
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <span className="time">{msg.timestamp} <Check size={12} color="#94a3b8" /><Check size={12} color="#94a3b8" style={{marginLeft: '-6px'}} /></span>
                                </>
                              )}
                            </div>
                          </div>
                          {msg.sender === 'user' && (
                            <div className="user-avatar-small">
                              {user.username.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                    
                    {asking && (
                      <div className="message-row bot">
                        <div className="ai-avatar-wrapper">
                          <div className="ai-avatar">R</div>
                        </div>
                        <div className="message-content">
                          <div className="message-bubble bot thinking">
                            <span className="dot"></span><span className="dot"></span><span className="dot"></span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  <div className="chat-input-container">
                    <div className="quick-actions">
                      <button onClick={() => handleAsk(undefined, "Summarize this document")}>
                        <FileTextIcon size={14} color="#8b5cf6" /> Summarize this document
                      </button>
                      <button onClick={() => handleAsk(undefined, "What are the key points?")}>
                        <Star size={14} color="#f59e0b" fill="#f59e0b" /> Key points
                      </button>
                      <button onClick={() => handleAsk(undefined, "List the main topics")}>
                        <List size={14} color="#3b82f6" /> Main topics
                      </button>
                      <button onClick={() => handleAsk(undefined, "Explain in detail")}>
                        <Search size={14} color="#ec4899" /> Explain in detail
                      </button>
                      <button onClick={() => handleAsk(undefined, "Find important data")}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg> Find important data
                      </button>
                    </div>
                    
                    <form className="input-box" onSubmit={(e) => handleAsk(e)}>
                      <input 
                        type="text" 
                        placeholder="Ask a question about the document..." 
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        disabled={asking}
                      />
                      <button type="submit" className="btn-send" disabled={asking || !question.trim()}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                      </button>
                    </form>
                    
                    <div className="disclaimer">
                      RetrievAI can make mistakes. Please verify important information.
                    </div>
                  </div>
                </div>
              </div>

              {/* Left Panel (Upload) moved to Right */}
              <div className={`left-panel ${uploading ? 'is-uploading' : ''}`}>
                <div className="welcome-text">
                  <h2>What would you like to research today? 👋</h2>
                  <p>Upload a document and ask questions, summarize content, or explore key insights.</p>
                </div>
                
                <div className="upload-card">
                  <div className="upload-header">
                    <div className="upload-icon-wrapper">
                      <UploadCloud size={20} color="#f41b35" />
                    </div>
                    <div>
                      <h3>Upload Document</h3>
                      <p>Upload a PDF to ask questions.</p>
                    </div>
                  </div>

                  {uploading ? (
                    <div className="upload-loading-container" style={{ borderColor: 'rgba(255,255,255,0.3)', background: 'transparent' }}>
                      <div className="paper-spinner">
                        <img src={loadingPaperImg} alt="Loading..." className="paper-img-1" />
                        <img src={loadingPaperImg} alt="Loading..." className="paper-img-2" />
                      </div>
                      <p style={{fontWeight: 600, color: '#ffffff'}}>Extracting knowledge...</p>
                      <p style={{fontSize: '0.8rem', color: '#f1f5f9', marginTop: '4px'}}>Please wait while we process the PDF.</p>
                    </div>
                  ) : (
                    <>
                      <div 
                        className="dropzone"
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                      >
                        <FileText size={32} color="#ffb3b3" strokeWidth={1.5} style={{marginBottom: '0.75rem'}} />
                        <p><strong>Drag & drop your PDF here</strong></p>
                        <p className="or-text">or</p>
                        <label className="btn-choose">
                          Choose File
                          <input type="file" accept=".pdf" onChange={handleFileChange} hidden />
                        </label>
                      </div>

                      {file && (
                        <div className="file-item">
                          <FileText size={20} color="#f41b35" />
                          <div className="file-info">
                            <span className="file-name">{file.name}</span>
                            <span className="file-size">{(file.size / (1024*1024)).toFixed(1)} MB • PDF</span>
                          </div>
                          <button className="btn-remove" onClick={() => setFile(null)}>
                            <X size={16} />
                          </button>
                        </div>
                      )}

                      <button 
                        className="btn-upload" 
                        onClick={handleUpload}
                        disabled={!file}
                      >
                        <UploadCloud size={16} /> Upload PDF
                      </button>
                    </>
                  )}
                </div>

              </div>
              
            </div>
          )}
          
          {/* Other Tabs */}
          
          {activeTab === 'favorites' && (
            <div style={{padding: '3rem', textAlign: 'center'}}>
              <Star size={64} color="#cbd5e1" style={{marginBottom: '1rem'}} />
              <h2 style={{fontSize: '1.5rem', marginBottom: '0.5rem'}}>Favorites</h2>
              <p style={{color: '#64748b'}}>Star your favorite responses to save them here.</p>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="documents-page" style={{padding: '2rem'}}>
              <h2 style={{fontSize: '1.5rem', marginBottom: '1.5rem', color: '#0f172a'}}>My Documents</h2>
              
              {recentDocs.length === 0 ? (
                <div style={{padding: '3rem', textAlign: 'center', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0'}}>
                  <Folder size={64} color="#cbd5e1" style={{marginBottom: '1rem', margin: '0 auto'}} />
                  <h3 style={{fontSize: '1.1rem', marginBottom: '0.5rem', color: '#334155'}}>No Documents Found</h3>
                  <p style={{color: '#64748b'}}>Upload a PDF from the dashboard to see it here.</p>
                </div>
              ) : (
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem'}}>
                  {recentDocs.map((doc, idx) => (
                    <div 
                      key={idx} 
                      style={{
                        background: 'white', padding: '1.25rem', borderRadius: '12px', 
                        border: activeDoc?.id === doc.id ? '2px solid #f41b35' : '1px solid #e2e8f0', 
                        display: 'flex', flexDirection: 'column', gap: '0.75rem', cursor: 'pointer'
                      }}
                      onClick={() => { switchDocument(doc); setActiveTab('dashboard'); }}
                    >
                      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                        <div style={{background: '#fef2f2', padding: '0.75rem', borderRadius: '8px'}}>
                          <FileText size={24} color="#f41b35" />
                        </div>
                        <div style={{position: 'relative'}} onClick={(e) => e.stopPropagation()}>
                          <button 
                            style={{background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer'}}
                            onClick={() => setActiveDocMenu(activeDocMenu === doc.id ? null : doc.id)}
                          >
                            <MoreVertical size={18} />
                          </button>
                          {activeDocMenu === doc.id && (
                            <div className="dropdown-menu" style={{right: 0, top: '100%', minWidth: '120px'}}>
                              <button 
                                className="logout-btn" 
                                onClick={() => handleDeleteDoc(doc.id)}
                              >
                                <Trash2 size={14} style={{display: 'inline', marginRight: '4px', verticalAlign: 'middle'}}/> Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        <h4 style={{fontSize: '0.9rem', color: '#0f172a', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}} title={doc.name}>{doc.name}</h4>
                        <p style={{fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem'}}>{doc.size} • Uploaded {doc.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="documents-page" style={{padding: '2rem'}}>
              <h2 style={{fontSize: '1.5rem', marginBottom: '1.5rem', color: '#0f172a'}}>Chat History</h2>
              
              {(() => {
                const stored = localStorage.getItem(`chat_history_${user.id}`)
                const historyData = stored ? JSON.parse(stored) : {}
                const historyDocs = recentDocs.filter(doc => historyData[doc.id] && historyData[doc.id].length > 0)
                
                if (historyDocs.length === 0) {
                  return (
                    <div style={{padding: '3rem', textAlign: 'center', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0'}}>
                      <History size={64} color="#cbd5e1" style={{marginBottom: '1rem', margin: '0 auto'}} />
                      <h3 style={{fontSize: '1.1rem', marginBottom: '0.5rem', color: '#334155'}}>No History Found</h3>
                      <p style={{color: '#64748b'}}>Start a conversation with one of your documents to see it here.</p>
                    </div>
                  )
                }

                return (
                  <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                    {historyDocs.map((doc, idx) => {
                      const chatMsgs = historyData[doc.id]
                      const lastMsg = chatMsgs[chatMsgs.length - 1]
                      
                      return (
                        <div 
                          key={idx}
                          style={{
                            background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', 
                            display: 'flex', alignItems: 'center', gap: '1.5rem', cursor: 'pointer',
                            transition: 'border-color 0.2s',
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f41b35'}
                          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
                          onClick={() => { switchDocument(doc); setActiveTab('dashboard'); }}
                        >
                          <div style={{background: '#fef2f2', padding: '1rem', borderRadius: '50%'}}>
                            <MessageSquare size={24} color="#f41b35" />
                          </div>
                          <div style={{flex: 1}}>
                            <h4 style={{fontSize: '1.1rem', color: '#0f172a', fontWeight: '600', marginBottom: '4px'}}>{doc.name}</h4>
                            <p style={{color: '#64748b', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '600px'}}>
                              <strong style={{color: '#334155'}}>{lastMsg.sender === 'user' ? 'You' : 'AI'}:</strong> {lastMsg.text}
                            </p>
                          </div>
                          <div style={{color: '#94a3b8', fontSize: '0.85rem'}}>
                            {lastMsg.timestamp}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )
              })()}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

function ExternalLinkIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline', marginLeft: '2px'}}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
  )
}
