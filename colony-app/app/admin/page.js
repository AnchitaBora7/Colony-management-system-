'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'

export default function AdminPage() {
  const router = useRouter()
  const [me, setMe] = useState(null)
  const [members, setMembers] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [editTarget, setEditTarget] = useState(null)
  const [editData, setEditData] = useState({})
  const [saving, setSaving] = useState(false)
  const [alert, setAlert] = useState(null)

  useEffect(() => {
    async function load() {
      const meResponse = await fetch('/api/auth/me', { cache: 'no-store' })
      if (!meResponse.ok) {
        router.replace('/login')
        return
      }

      const { member } = await meResponse.json()
      if (member?.role !== 'admin') {
        router.replace('/dashboard')
        return
      }

      setMe(member)
      await fetchMembers()
      setLoading(false)
    }

    load()
  }, [router])

  async function fetchMembers() {
    const response = await fetch('/api/members', { cache: 'no-store' })
    const { members = [] } = await response.json()
    setMembers(members)
    setFiltered(members)
  }

  useEffect(() => {
    let result = members

    if (search) {
      const query = search.toLowerCase()
      result = result.filter((member) =>
        member.full_name?.toLowerCase().includes(query) ||
        member.email?.toLowerCase().includes(query) ||
        member.flat_number?.toLowerCase().includes(query)
      )
    }

    if (typeFilter) {
      result = result.filter((member) => member.ownership_type === typeFilter)
    }

    setFiltered(result)
  }, [search, typeFilter, members])

  function openEdit(member) {
    setEditTarget(member)
    setEditData({ ...member })
  }

  function showAlert(type, msg) {
    setAlert({ type, msg })
    setTimeout(() => setAlert(null), 4000)
  }

  async function saveEdit() {
    setSaving(true)

    const response = await fetch(`/api/members/${editTarget.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: editData.full_name,
        phone: editData.phone,
        flat_number: editData.flat_number,
        ownership_type: editData.ownership_type,
        role: editData.role,
      }),
    })
    const result = await response.json()

    if (!response.ok) {
      showAlert('error', result.error || 'Update failed.')
    } else {
      showAlert('success', `${editData.full_name} updated successfully.`)
      setEditTarget(null)
      await fetchMembers()
    }

    setSaving(false)
  }

  async function deleteMember(member) {
    if (!confirm(`Delete ${member.full_name}? This cannot be undone.`)) return

    const response = await fetch(`/api/members/${member.id}`, { method: 'DELETE' })
    const result = await response.json()

    if (!response.ok) {
      showAlert('error', result.error || 'Delete failed.')
    } else {
      showAlert('success', `${member.full_name} deleted.`)
      await fetchMembers()
    }
  }

  if (loading) {
    return <div className="loading-page"><div className="spinner" /><p>Loading...</p></div>
  }

  return (
    <>
      <Navbar role={me?.role} />
      <div className="page-wrap">
        <div className="page-header">
          <h2>All Members</h2>
          <a href="/register" className="btn btn-primary">+ Add Member</a>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type === 'error' ? 'error' : 'success'}`}>
            {alert.msg}
          </div>
        )}

        <div className="search-bar">
          <input
            type="text"
            placeholder="Search name, email, flat..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            style={{ width: 160 }}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="owner">Owners</option>
            <option value="tenant">Tenants</option>
          </select>
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Flat</th>
                  <th>Type</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((member) => (
                  <tr key={member.id}>
                    <td><b>{member.full_name}</b></td>
                    <td style={{ fontSize: 12 }}>{member.email}</td>
                    <td>{member.phone || '-'}</td>
                    <td>{member.flat_number}</td>
                    <td><span className={`pill pill-${member.ownership_type}`}>{member.ownership_type}</span></td>
                    <td><span className={`pill pill-${member.role}`}>{member.role}</span></td>
                    <td style={{ fontSize: 12 }}>{member.join_date}</td>
                    <td>
                      <button className="btn btn-edit" onClick={() => openEdit(member)}>Edit</button>{' '}
                      <button className="btn btn-danger" onClick={() => deleteMember(member)}>Delete</button>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      style={{ textAlign: 'center', color: 'var(--muted)', padding: 32 }}
                    >
                      No members found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p style={{ fontSize: 12, color: 'var(--muted)' }}>
          Showing {filtered.length} of {members.length} members
        </p>
      </div>

      <div className={`modal-bg${editTarget ? ' open' : ''}`}>
        <div className="modal">
          <div className="modal-title">Edit Member - {editTarget?.full_name}</div>
          <div className="form-grid">
            {[
              ['Full Name', 'full_name', 'text'],
              ['Phone', 'phone', 'text'],
              ['Flat Number', 'flat_number', 'text'],
            ].map(([label, key, type]) => (
              <div className="form-group" key={key}>
                <label>{label}</label>
                <input
                  type={type}
                  value={editData[key] ?? ''}
                  onChange={(e) => setEditData((prev) => ({ ...prev, [key]: e.target.value }))}
                />
              </div>
            ))}
            <div className="form-group">
              <label>Ownership Type</label>
              <select
                value={editData.ownership_type || 'tenant'}
                onChange={(e) =>
                  setEditData((prev) => ({ ...prev, ownership_type: e.target.value }))
                }
              >
                <option value="owner">Owner</option>
                <option value="tenant">Tenant</option>
              </select>
            </div>
            <div className="form-group">
              <label>Role</label>
              <select
                value={editData.role || 'member'}
                onChange={(e) => setEditData((prev) => ({ ...prev, role: e.target.value }))}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setEditTarget(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={saveEdit} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
