'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'

const EMPTY = {
  full_name: '',
  email: '',
  password: 'colony123',
  phone: '',
  flat_number: '',
  ownership_type: 'tenant',
  role: 'member',
}

export default function RegisterPage() {
  const router = useRouter()
  const [me, setMe] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState(null)

  useEffect(() => {
    async function loadMe() {
      const response = await fetch('/api/auth/me', { cache: 'no-store' })
      if (!response.ok) {
        router.replace('/login')
        return
      }

      const { member } = await response.json()
      if (member?.role !== 'admin') {
        router.replace('/dashboard')
        return
      }

      setMe(member)
    }

    loadMe()
  }, [router])

  async function handleSubmit(e) {
    e.preventDefault()
    setAlert(null)

    if (!form.full_name || !form.email || !form.flat_number) {
      setAlert({ type: 'error', msg: 'Full name, email, and flat number are required.' })
      return
    }

    setLoading(true)

    const response = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const result = await response.json()

    if (!response.ok) {
      setAlert({ type: 'error', msg: result.error || 'Registration failed.' })
      setLoading(false)
      return
    }

    setAlert({
      type: 'success',
      msg: `${form.full_name} registered successfully. Default password: ${form.password}`,
    })
    setForm(EMPTY)
    setLoading(false)
  }

  if (!me) return <div className="loading-page"><div className="spinner" /></div>

  return (
    <>
      <Navbar role={me.role} />
      <div className="page-wrap">
        <div className="page-header">
          <h2>Register New Member</h2>
          <a href="/admin" className="btn btn-outline">Back to Members</a>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type === 'error' ? 'error' : 'success'}`}>
            {alert.msg}
          </div>
        )}

        <div className="card" style={{ maxWidth: 640 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) => setForm((prev) => ({ ...prev, full_name: e.target.value }))}
                  placeholder="e.g. Priya Sharma"
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="priya@email.com"
                />
              </div>
              <div className="form-group">
                <label>Default Password</label>
                <input
                  type="text"
                  value={form.password}
                  onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="colony123"
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 9876543210"
                />
              </div>
              <div className="form-group">
                <label>Flat Number *</label>
                <input
                  type="text"
                  value={form.flat_number}
                  onChange={(e) => setForm((prev) => ({ ...prev, flat_number: e.target.value }))}
                  placeholder="B-204"
                />
              </div>
              <div className="form-group">
                <label>Ownership Type</label>
                <select
                  value={form.ownership_type}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, ownership_type: e.target.value }))
                  }
                >
                  <option value="owner">Owner</option>
                  <option value="tenant">Tenant</option>
                </select>
              </div>
              <div className="form-group">
                <label>Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button className="btn btn-success" type="submit" disabled={loading}>
                {loading ? 'Registering...' : 'Register Member'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setForm(EMPTY)}>
                Clear
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
