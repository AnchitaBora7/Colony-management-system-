'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'

export default function Dashboard() {
  const router = useRouter()
  const [member, setMember] = useState(null)
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const meResponse = await fetch('/api/auth/me', { cache: 'no-store' })
      if (!meResponse.ok) {
        router.replace('/login')
        return
      }

      const { member: me } = await meResponse.json()
      setMember(me)

      if (me?.role === 'admin') {
        const membersResponse = await fetch('/api/members', { cache: 'no-store' })
        const { members = [] } = await membersResponse.json()

        const owners = members.filter((item) => item.ownership_type === 'owner').length
        const tenants = members.filter((item) => item.ownership_type === 'tenant').length
        const admins = members.filter((item) => item.role === 'admin').length

        setStats({ total: members.length, owners, tenants, admins })
        setRecent(members.slice(0, 8))
      }

      setLoading(false)
    }

    load()
  }, [router])

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading...</p></div>

  return (
    <>
      <Navbar role={member?.role} />
      <div className="page-wrap">
        {member?.role === 'admin' ? (
          <AdminDash stats={stats} recent={recent} member={member} />
        ) : (
          <MemberDash member={member} />
        )}
      </div>
    </>
  )
}

function AdminDash({ stats, recent, member }) {
  return (
    <>
      <div className="page-header">
        <h2>Welcome, {member?.full_name?.split(' ')[0]}</h2>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-num">{stats?.total}</div>
          <div className="stat-lbl">Total Members</div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: '#27AE60' }}>
          <div className="stat-num">{stats?.owners}</div>
          <div className="stat-lbl">Owners</div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: '#F39C12' }}>
          <div className="stat-num">{stats?.tenants}</div>
          <div className="stat-lbl">Tenants</div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: '#8E44AD' }}>
          <div className="stat-num">{stats?.admins}</div>
          <div className="stat-lbl">Admins</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Recently Added Members</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Flat</th>
                <th>Type</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((item) => (
                <tr key={item.id}>
                  <td><b>{item.full_name}</b></td>
                  <td>{item.email}</td>
                  <td>{item.flat_number}</td>
                  <td><span className={`pill pill-${item.ownership_type}`}>{item.ownership_type}</span></td>
                  <td><span className={`pill pill-${item.role}`}>{item.role}</span></td>
                  <td>{item.join_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

function MemberDash({ member }) {
  if (!member) return null

  return (
    <>
      <div className="page-header">
        <h2>My Profile</h2>
      </div>
      <div className="card">
        <div className="profile-header">
          <div className="avatar">{member.full_name?.[0]}</div>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>
              {member.full_name}
            </h3>
            <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>
              {member.email} | <span className={`pill pill-${member.role}`}>{member.role}</span>
            </p>
          </div>
        </div>
        <div className="info-grid">
          <div className="info-item"><label>Flat Number</label><div className="val">{member.flat_number}</div></div>
          <div className="info-item"><label>Phone</label><div className="val">{member.phone || '-'}</div></div>
          <div className="info-item"><label>Ownership</label><div className="val"><span className={`pill pill-${member.ownership_type}`}>{member.ownership_type}</span></div></div>
          <div className="info-item"><label>Member Since</label><div className="val">{member.join_date}</div></div>
        </div>
      </div>
    </>
  )
}
