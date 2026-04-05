'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const highlights = [
  { value: '24/7', label: 'Member access' },
  { value: '120+', label: 'Homes managed' },
  { value: 'Secure', label: 'SQL auth' },
]

export default function LoginPage() {
  const router = useRouter()
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [regData, setRegData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    flat_number: '',
    ownership_type: 'tenant',
  })

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const result = await response.json()

    if (!response.ok) {
      setError(result.error || 'Login failed.')
      setLoading(false)
      return
    }

    router.push('/dashboard')
  }

  async function handleRegister(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(regData),
    })
    const result = await response.json()

    if (!response.ok) {
      setError(result.error || 'Registration failed.')
      setLoading(false)
      return
    }

    setSuccess(result.message || 'Registered successfully. You can log in now.')
    setLoading(false)
    setTab('login')
    setEmail(regData.email)
  }

  return (
    <div className="login-page">
      <div className="auth-shell">
        <aside className="auth-hero">
          <div>
            <div className="hero-badge">Colony OS</div>
            <h1>Manage residents, flats, and colony operations in one place.</h1>
            <p>
              A modern membership dashboard for MIT Bengaluru's DBS Lab project with secure
              authentication and smooth member onboarding.
            </p>
          </div>

          <div className="hero-highlights">
            {highlights.map((item) => (
              <div className="hero-stat" key={item.label}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </aside>

        <div className="login-card">
          <div className="login-logo">
            <div className="icon">CM</div>
            <p className="eyebrow">Welcome back</p>
            <h2>Colony Membership System</h2>
            <p>MIT Bengaluru | CSS 2212 | DBS Lab</p>
          </div>

          <div className="login-tabs">
            <button
              type="button"
              className={`login-tab${tab === 'login' ? ' active' : ''}`}
              onClick={() => {
                setTab('login')
                setError('')
                setSuccess('')
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={`login-tab${tab === 'register' ? ' active' : ''}`}
              onClick={() => {
                setTab('register')
                setError('')
                setSuccess('')
              }}
            >
              Register
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          {tab === 'login' && (
            <form onSubmit={handleLogin} className="auth-form">
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  required
                />
              </div>
              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>
              <button className="btn btn-primary auth-submit" type="submit" disabled={loading}>
                {loading ? 'Logging in...' : 'Login to Dashboard'}
              </button>
            </form>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="auth-form">
              <div className="form-grid">
                <div className="form-group full">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    value={regData.full_name}
                    onChange={(e) => setRegData((prev) => ({ ...prev, full_name: e.target.value }))}
                    placeholder="Your full name"
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={regData.email}
                    onChange={(e) => setRegData((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="you@email.com"
                  />
                </div>
                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    value={regData.password}
                    onChange={(e) => setRegData((prev) => ({ ...prev, password: e.target.value }))}
                    placeholder="Min 6 characters"
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="text"
                    value={regData.phone}
                    onChange={(e) => setRegData((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="+91 9876543210"
                  />
                </div>
                <div className="form-group">
                  <label>Flat Number *</label>
                  <input
                    type="text"
                    value={regData.flat_number}
                    onChange={(e) => setRegData((prev) => ({ ...prev, flat_number: e.target.value }))}
                    placeholder="A-101"
                  />
                </div>
                <div className="form-group">
                  <label>Ownership Type</label>
                  <select
                    value={regData.ownership_type}
                    onChange={(e) =>
                      setRegData((prev) => ({ ...prev, ownership_type: e.target.value }))
                    }
                  >
                    <option value="owner">Owner</option>
                    <option value="tenant">Tenant</option>
                  </select>
                </div>
              </div>
              <button className="btn btn-success auth-submit" type="submit" disabled={loading}>
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
