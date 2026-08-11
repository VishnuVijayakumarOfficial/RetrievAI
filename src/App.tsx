import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Dashboard from './Dashboard'
import './index.css'
import retrivalVideo from './assets/retrivalvideo.mp4'

export interface CustomUser {
  id: string
  username: string
  full_name?: string
}

function App() {
  const [user, setUser] = useState<CustomUser | null>(null)
  const [isLogin, setIsLogin] = useState(true)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // FAQ State
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  // Check if user is saved in localStorage on load
  useEffect(() => {
    const savedUser = localStorage.getItem('retrivai_user')
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (e) {
        localStorage.removeItem('retrivai_user')
      }
    }
  }, [])

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    
    try {
      if (isLogin) {
        // Custom Login Logic
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('username', username.trim())
          .eq('password', password)
          .single()

        if (error || !data) {
          throw new Error('Invalid username or password')
        }

        // Login successful
        const loggedInUser: CustomUser = {
          id: data.id,
          username: data.username,
          full_name: data.full_name
        }
        setUser(loggedInUser)
        localStorage.setItem('retrivai_user', JSON.stringify(loggedInUser))

      } else {
        // Custom Register Logic
        // 1. Check if user already exists
        const { data: existingUser } = await supabase
          .from('users')
          .select('id')
          .eq('username', username.trim())
          .maybeSingle()
          
        if (existingUser) {
          throw new Error('Username already exists')
        }

        // 2. Insert new user
        const { data, error } = await supabase
          .from('users')
          .insert([
            { 
              username: username.trim(), 
              password: password, // Storing in plain text as requested
              full_name: fullName 
            }
          ])
          .select()
          .single()

        if (error) throw error

        // Automatically log them in after registration
        const newUser: CustomUser = {
          id: data.id,
          username: data.username,
          full_name: data.full_name
        }
        setUser(newUser)
        localStorage.setItem('retrivai_user', JSON.stringify(newUser))
      }
    } catch (error: any) {
      setErrorMsg(error.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  // Handle logout
  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('retrivai_user')
  }

  const toggleFaq = (index: number) => {
    if (openFaq === index) {
      setOpenFaq(null)
    } else {
      setOpenFaq(index)
    }
  }

  if (user) {
    return <Dashboard user={user} onLogout={handleLogout} />
  }

  return (
    <>
      <nav className="navbar">
        <div className="logo">
          <div className="logo-icon">❤️</div>
          <div className="logo-text">
            <h2>RetrievAI</h2>
            <p>Research Paper Assistant</p>
          </div>
        </div>
        
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#use-cases">Use Cases</a>
          <a href="#reviews">Reviews</a>
          <a href="#faq">FAQ</a>
        </div>
        
        <div className="nav-actions">
          <a href="#login" className="btn-primary">Sign In</a>
        </div>
      </nav>

      <main>
        {/* Animated Hero Section */}
        <section className="hero-section">
          <div className="hero-content animate-fade-in-up">
            <div className="badge">
              <span>✨</span> AI POWERED RESEARCH ASSISTANT
            </div>
            
            <h1>
              Research <span className="text-gradient">Smarter,</span><br />
              Discover <span className="text-gradient">Faster.</span>
            </h1>
            
            <p className="hero-subtitle">
              RetrievAI helps you understand complex research papers instantly. Upload, ask questions, and get accurate answers with real citations.
            </p>

          </div>
          
        </section>

        {/* Full Width Video Section */}
        <div className="hero-visual animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <video 
            src={retrivalVideo} 
            autoPlay 
            loop 
            muted 
            playsInline 
            className="hero-video"
          />
        </div>

        {/* Stats Section */}
        <section className="stats-container animate-fade-in" style={{animationDelay: '0.4s'}}>
          <div className="stat-item">
            <div className="stat-icon">📄</div>
            <div className="stat-info">
              <h3>10K+</h3>
              <p>Papers Analyzed</p>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">💬</div>
            <div className="stat-info">
              <h3>25K+</h3>
              <p>Questions Answered</p>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>5K+</h3>
              <p>Happy Researchers</p>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">⏱️</div>
            <div className="stat-info">
              <h3>5000+</h3>
              <p>Hours Saved</p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="section features-section">
          <div className="section-header">
            <h2>Supercharge Your Research</h2>
            <p>Everything you need to digest papers 10x faster.</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📄</div>
              <h3>Universal Upload</h3>
              <p>Upload PDF, DOCX, or TXT files. We parse complex layouts, tables, and math equations seamlessly.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Natural Language Q&A</h3>
              <p>Ask anything about the paper as if you were talking to the authors themselves.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Accurate Citations</h3>
              <p>Every answer includes a direct citation and page number so you can verify the source.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Instant Summaries</h3>
              <p>Get a TL;DR of the abstract, methodology, and conclusions in seconds.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3>Multi-Doc Chat</h3>
              <p>Compare multiple papers at once to synthesize literature reviews effortlessly.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Private & Secure</h3>
              <p>Your documents are encrypted and never used to train public models.</p>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="section how-it-works-section">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Three simple steps to mastery.</p>
          </div>
          <div className="steps-container">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3>Upload Document</h3>
              <p>Drag and drop your research paper into the dashboard.</p>
            </div>
            <div className="step-arrow">➔</div>
            <div className="step-card">
              <div className="step-number">2</div>
              <h3>Ask Questions</h3>
              <p>Type what you want to know. E.g., "Summarize the methodology."</p>
            </div>
            <div className="step-arrow">➔</div>
            <div className="step-card">
              <div className="step-number">3</div>
              <h3>Get Insights</h3>
              <p>Receive accurate answers with direct citations to the text.</p>
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section id="use-cases" className="section use-cases-section">
          <div className="section-header">
            <h2>Built For You</h2>
            <p>Join thousands of professionals using RetrievAI.</p>
          </div>
          <div className="use-cases-grid">
            <div className="use-case-card">
              <div className="use-case-img student-img">🎓</div>
              <h3>Students</h3>
              <p>Ace your assignments and literature reviews by quickly finding key information in assigned readings.</p>
            </div>
            <div className="use-case-card">
              <div className="use-case-img researcher-img">🔬</div>
              <h3>Researchers</h3>
              <p>Stay up-to-date with the latest publications and synthesize cross-paper findings efficiently.</p>
            </div>
            <div className="use-case-card">
              <div className="use-case-img professional-img">💼</div>
              <h3>Professionals</h3>
              <p>Extract actionable insights from industry reports, whitepapers, and technical manuals.</p>
            </div>
          </div>
        </section>

        {/* Reviews Section */}
        <section id="reviews" className="section reviews-section">
          <div className="section-header">
            <h2>What Users Are Saying</h2>
            <p>Don't just take our word for it.</p>
          </div>
          <div className="reviews-grid">
            <div className="review-card">
              <div className="stars">★★★★★</div>
              <p>"RetrievAI saved my PhD. I can now digest 5 papers a day instead of 1. The citations are incredibly accurate."</p>
              <div className="reviewer">
                <strong>Sarah J.</strong>
                <span>PhD Candidate, Stanford</span>
              </div>
            </div>
            <div className="review-card">
              <div className="stars">★★★★★</div>
              <p>"The best tool for literature reviews. I just upload a batch of PDFs and ask it to compare their methodologies."</p>
              <div className="reviewer">
                <strong>Dr. Michael Chen</strong>
                <span>Lead Researcher, BioTech</span>
              </div>
            </div>
            <div className="review-card">
              <div className="stars">★★★★★</div>
              <p>"I use this to read long legal documents and technical whitepapers. It's like having a reading assistant."</p>
              <div className="reviewer">
                <strong>Elena R.</strong>
                <span>Corporate Strategist</span>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="section faq-section">
          <div className="section-header">
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="faq-window-container">
            {[
              { q: "What file types do you support?", a: "We currently support PDF, DOCX, and TXT files. We are working on adding support for EPUB and more." },
              { q: "Is my data secure?", a: "Yes. Your documents are encrypted at rest and in transit. We never use your personal documents to train our AI models." },
              { q: "How accurate are the citations?", a: "Extremely accurate. The AI is constrained to only use information found directly in the uploaded text and will point you to the exact page number." },
              { q: "Can I cancel my subscription?", a: "Yes, you can cancel at any time from your account settings. You will retain access until the end of your billing cycle." }
            ].map((faq, index) => (
              <div className="glass-card faq-window" key={index}>
                <div className="card-header">
                  <div className="dot red"></div>
                  <div className="dot yellow"></div>
                  <div className="dot green"></div>
                </div>
                <div className="card-body faq-body">
                  <div className="faq-chat-item">
                    <div 
                      className="mock-message user faq-clickable" 
                      onClick={() => toggleFaq(index)}
                    >
                      {faq.q}
                      <span className="faq-toggle-icon">{openFaq === index ? '−' : '+'}</span>
                    </div>
                    <div className={`faq-answer-wrapper ${openFaq === index ? 'open' : ''}`}>
                      <div className="mock-message ai faq-answer-bubble">
                        {faq.a}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Login / Register Section (Moved to Bottom) */}
        <section id="login" className="section auth-section">
          <div className="auth-wrapper bottom-auth">
            <div className="auth-text">
              <h2>Ready to dive in?</h2>
              <p>Create your account today and start researching smarter.</p>
            </div>
            <div className="auth-container glass-card">
              <div className="auth-header">
                <button 
                  className={`auth-tab ${isLogin ? 'active' : ''}`}
                  onClick={() => { setIsLogin(true); setErrorMsg(''); }}
                >
                  Sign In
                </button>
                <button 
                  className={`auth-tab ${!isLogin ? 'active' : ''}`}
                  onClick={() => { setIsLogin(false); setErrorMsg(''); }}
                >
                  Register
                </button>
              </div>

              <form onSubmit={handleAuth}>
                {!isLogin && (
                  <div className="form-group">
                    <label>Full Name</label>
                    <input 
                      type="text" 
                      placeholder="John Doe" 
                      required 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                )}
                
                <div className="form-group">
                  <label>Username</label>
                  <input 
                    type="text" 
                    placeholder="johndoe" 
                    required 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
                
                <div className="form-group">
                  <label>Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                {errorMsg && (
                  <div className="error-message">
                    {errorMsg}
                  </div>
                )}
                
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-logo">
            <div className="logo-icon">❤️</div>
            <h2>RetrievAI</h2>
          </div>
          <p>© 2026 RetrievAI. All rights reserved.</p>
        </div>
      </footer>
    </>
  )
}

export default App
