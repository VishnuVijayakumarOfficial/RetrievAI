import { useState } from 'react'
import './index.css'

function App() {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <>
      <nav className="navbar">
        <div className="logo">
          <div className="logo-icon">❤️</div>
          <div className="logo-text">
            <h2>RetrievAI</h2>
       
          </div>
        </div>
        
        <div className="nav-links">
          <a href="#">Features</a>
          <a href="#">How It Works</a>
          <a href="#">Use Cases</a>
          <a href="#">Reviews</a>
          <a href="#">Pricing</a>
          <a href="#">FAQ</a>
        </div>
        
        <div className="nav-actions">
          <a href="#" className="sign-in-link">Sign in</a>
          <button className="btn-primary">Get Started Free &rarr;</button>
        </div>
      </nav>

      <main className="hero-container">
        <div className="hero-content">
          <div className="badge">
            <span>✨</span> AI POWERED RESEARCH ASSISTANT
          </div>
          
          <h1>
            Research <span className="text-red">Smarter,</span><br />
            Discover <span className="text-red">Faster.</span>
          </h1>
          
          <p>
            RetrievAI helps you understand complex research papers instantly. Upload, ask questions, and get accurate answers with real citations.
          </p>
          
          <div className="hero-actions">
            <button className="btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
              Start Exploring Papers &rarr;
            </button>
         
          </div>
          
          <div className="features-row">
            <div className="feature-item">
              <div className="feature-icon">📄</div>
              <h4>Upload & Analyze</h4>
              <p>PDF, DOCX, TXT</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">💬</div>
              <h4>Ask Anything</h4>
              <p>Natural Language</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🎯</div>
              <h4>Accurate Answers</h4>
              <p>With Citations</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">⚡</div>
              <h4>Save Time</h4>
              <p>Boost Productivity</p>
            </div>
          </div>
        </div>
        
        <div className="auth-wrapper">
          <div className="auth-container">
            <div className="auth-header">
              <button 
                className={`auth-tab ${isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(true)}
              >
                Sign In
              </button>
              <button 
                className={`auth-tab ${!isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(false)}
              >
                Register
              </button>
            </div>

            <form onSubmit={(e) => e.preventDefault()}>
              {!isLogin && (
                <div className="form-group">
                  <label>Full Name</label>
                  <input type="text" placeholder="John Doe" required />
                </div>
              )}
              
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" placeholder="you@example.com" required />
              </div>
              
              <div className="form-group">
                <label>Password</label>
                <input type="password" placeholder="••••••••" required />
              </div>
              
              <button type="submit" className="submit-btn">
                {isLogin ? 'Sign In' : 'Create Free Account'}
              </button>
            </form>
          </div>
        </div>
      </main>

      <section className="stats-container">
        <div className="stat-item">
          <div className="stat-icon">📄</div>
          <div className="stat-info">
            <h3>10K+</h3>
            <p>Research Papers Analyzed</p>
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
    </>
  )
}

export default App
