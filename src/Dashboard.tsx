import './index.css'
import type { CustomUser } from './App'

interface DashboardProps {
  user: CustomUser
  onLogout: () => void
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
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

      <div className="auth-container" style={{ maxWidth: '100%' }}>
        <h2>Welcome to your Dashboard{user.full_name ? `, ${user.full_name}` : ''}!</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>
          You are signed in as: <strong>{user.username}</strong>
        </p>
        <p style={{ marginTop: '2rem' }}>
          From here, you can start exploring papers, analyzing documents, and asking questions. (Future features will appear here)
        </p>
      </div>
    </div>
  )
}
