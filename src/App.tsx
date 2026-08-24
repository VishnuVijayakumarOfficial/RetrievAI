import { useState, useEffect, useRef } from 'react'
import { supabase } from './supabase'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Eye, EyeOff } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

import Dashboard from './Dashboard'
import './index.css'
import retrivalVideo from './assets/retrivalvideo.mp4'
import loginImg from './assets/login.png'
import loginPasswordImg from './assets/loginpassord.png'
import retrievAILogo from './assets/RetrievAI_logo.png'

export interface CustomUser {
  id: string
  email: string
  full_name?: string
}

function App() {
  const [user, setUser] = useState<CustomUser | null>(null)
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [isPasswordFocused, setIsPasswordFocused] = useState(false)
  const [isForgotPassword, setIsForgotPassword] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const loginImgRef = useRef<HTMLImageElement>(null)
  const textContainerRef = useRef<HTMLParagraphElement>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage(null)
    }, 3000)
  }

  useGSAP(() => {
    if (loginImgRef.current) {
      gsap.fromTo(loginImgRef.current,
        { x: -150 }, // Start off-center left
        {
          x: 150,    // Move to off-center right
          scrollTrigger: {
            trigger: loginImgRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          }
        }
      );
    }

    if (textContainerRef.current) {
      gsap.fromTo(
        textContainerRef.current.querySelectorAll('.stagger-char'),
        { opacity: 0, x: -20 },
        {
          opacity: 1,
          x: 0,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: {
            trigger: textContainerRef.current,
            start: "top 90%",
            end: "top 60%",
            scrub: 1,
          }
        }
      );
    }
  }, []);



  // Check if user is saved in localStorage on load
  useEffect(() => {
    const savedUser = localStorage.getItem('retrivai_user')
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        localStorage.removeItem('retrivai_user')
      }
    }
  }, [])

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    
    try {
      if (isForgotPassword) {
        // Password Reset Logic
        if (!email.trim() || !password.trim()) {
          throw new Error('Please enter email and new password')
        }
        
        const { data: existingUser } = await supabase
          .from('users')
          .select('id')
          .eq('username', email.trim())
          .maybeSingle()
          
        if (!existingUser) {
          throw new Error('No user found with this email')
        }
        
        const { data: updatedRows, error } = await supabase
          .from('users')
          .update({ password: password })
          .eq('username', email.trim())
          .select()
          
        if (error) throw error
        
        if (!updatedRows || updatedRows.length === 0) {
          throw new Error('Update failed! Check your Supabase RLS policies (you may need an UPDATE policy for this table).')
        }
        
        showToast("Password updated successfully!")
        setIsForgotPassword(false)
        setIsLogin(true)
        setPassword('')
        return
      }

      if (isLogin) {
        // Custom Login Logic
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('username', email.trim())
          .eq('password', password)
          .single()

        if (error || !data) {
          throw new Error('Invalid email or password')
        }

        // Login successful
        const loggedInUser: CustomUser = {
          id: data.id,
          email: data.username,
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
          .eq('username', email.trim())
          .maybeSingle()
          
        if (existingUser) {
          throw new Error('Email already exists')
        }

        // 2. Insert new user
        const { data, error } = await supabase
          .from('users')
          .insert([
            { 
              username: email.trim(), 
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
          email: data.username,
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


  if (user) {
    return <Dashboard onLogout={handleLogout} user={user} />
  }

  const animateCharacters = (text: string) => {
    return text.split('').map((char, index) => (
      <span 
        key={index} 
        className="anim-char" 
        style={{ animationDelay: `${index * 0.03}s` }}
      >
        {char === ' ' ? '\u00A0' : char}
      </span>
    ));
  };

  return (
    <>
      {toastMessage && (
        <div className="toast-notification">
          {toastMessage}
        </div>
      )}
      <nav className="navbar">
        <div 
          className="logo" 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{ cursor: 'pointer' }}
        >
          <img src={retrievAILogo} alt="RetrievAI Logo" style={{ height: '60px', objectFit: 'contain' }} />
        </div>
        
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#use-cases">Use Cases</a>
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
            
            <h1 className="hover-title">
              <div style={{ whiteSpace: 'nowrap' }}>
                {animateCharacters("Research ")}
                <span className="text-gradient" style={{ display: 'inline-block' }}>
                  {animateCharacters("Smarter,")}
                </span>
              </div>
              <div style={{ whiteSpace: 'nowrap' }}>
                {animateCharacters("Discover ")}
                <span className="text-gradient" style={{ display: 'inline-block' }}>
                  {animateCharacters("Faster.")}
                </span>
              </div>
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

        {/* Login / Register Section (Moved to Bottom) */}
        <section id="login" className="section auth-section">
          <div className="auth-wrapper bottom-auth">
            <div className="auth-text">
              <h2 style={{ display: 'inline-block' }}>
                {"Ready to dive in?".split('').map((char, index) => (
                  <span 
                    key={index} 
                    className="brand-letter" 
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </span>
                ))}
              </h2>
              <p ref={textContainerRef}>
                {"Create your account today and start researching smarter.".split('').map((char, i) => (
                  <span key={i} className="stagger-char" style={{ display: 'inline-block' }}>
                    {char === ' ' ? '\u00A0' : char}
                  </span>
                ))}
              </p>
              <div className="auth-image-container" style={{ marginTop: '2rem', textAlign: 'center', overflow: 'hidden' }}>
                <img 
                  ref={loginImgRef}
                  src={isPasswordFocused ? loginPasswordImg : loginImg} 
                  alt="Login Status" 
                  style={{ maxWidth: '100%', maxHeight: '300px', objectFit: 'contain' }}
                />
              </div>
            </div>
            <div className="auth-container glass-card">
              {isForgotPassword ? (
                <>
                  <div className="auth-header" style={{ marginBottom: '1rem', borderBottom: 'none' }}>
                    <h3 style={{ margin: 0, color: '#0f172a' }}>Reset Password</h3>
                  </div>
                  <form onSubmit={handleAuth}>
                    <div className="form-group">
                      <label>Email</label>
                      <input 
                        type="email" 
                        placeholder="Enter your email" 
                        required 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>New Password</label>
                      <div className="password-input-container">
                        <input 
                          type={showPassword ? "text" : "password"} 
                          placeholder="Enter your new password" 
                          required 
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          onFocus={() => setIsPasswordFocused(true)}
                          onBlur={() => setIsPasswordFocused(false)}
                          style={{ paddingRight: '2.5rem' }}
                        />
                        <div 
                          className="password-toggle-icon" 
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </div>
                      </div>
                    </div>
                    
                    {errorMsg && (
                      <div className="error-message">
                        {errorMsg}
                      </div>
                    )}
                    
                    <button type="submit" className="submit-btn" disabled={loading}>
                      {loading ? 'Processing...' : 'Update Password'}
                    </button>
                    
                    <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                      <a href="#" style={{ fontSize: '0.85rem', color: '#f41b35', textDecoration: 'none', fontWeight: 500 }} onClick={(e) => { e.preventDefault(); setIsForgotPassword(false); setErrorMsg(''); }}>
                        Back to Login
                      </a>
                    </div>
                  </form>
                </>
              ) : (
                <>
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
                          placeholder="Enter your full name" 
                          required 
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                        />
                      </div>
                    )}
                    
                    <div className="form-group">
                      <label>Email</label>
                      <input 
                        type="email" 
                        placeholder="Enter your email" 
                        required 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Password</label>
                      <div className="password-input-container">
                        <input 
                          type={showPassword ? "text" : "password"} 
                          placeholder="Enter your password" 
                          required 
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          onFocus={() => setIsPasswordFocused(true)}
                          onBlur={() => setIsPasswordFocused(false)}
                          style={{ paddingRight: '2.5rem' }}
                        />
                        <div 
                          className="password-toggle-icon" 
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </div>
                      </div>
                    </div>

                    {isLogin && (
                      <div className="forgot-password" style={{ textAlign: 'right', marginTop: '-10px', marginBottom: '15px' }}>
                        <a href="#" style={{ fontSize: '0.85rem', color: '#f41b35', textDecoration: 'none', fontWeight: 500 }} onClick={(e) => { e.preventDefault(); setIsForgotPassword(true); setErrorMsg(''); }}>Forgot Password?</a>
                      </div>
                    )}

                    {errorMsg && (
                      <div className="error-message">
                        {errorMsg}
                      </div>
                    )}
                    
                    <button type="submit" className="submit-btn" disabled={loading}>
                      {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <div 
            className="footer-logo" 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{ cursor: 'pointer' }}
          >
            <img src={retrievAILogo} alt="RetrievAI Logo" style={{ height: '45px', objectFit: 'contain' }} />
          </div>
          <p>© 2026 RetrievAI. All rights reserved.</p>
        </div>
      </footer>
    </>
  )
}

export default App
