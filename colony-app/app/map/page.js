'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'

export default function MapPage() {
  const router = useRouter()
  const [me, setMe] = useState(null)
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const meResponse = await fetch('/api/auth/me', { cache: 'no-store' })
      if (!meResponse.ok) {
        router.replace('/login')
        return
      }

      const { member } = await meResponse.json()
      const membersResponse = await fetch('/api/members', { cache: 'no-store' })
      const { members = [] } = await membersResponse.json()

      setMe(member)
      setMembers(members)
      setLoading(false)
    }

    load()
  }, [router])

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading...</p></div>

  const owners = members.filter((member) => member.ownership_type === 'owner').length
  const tenants = members.filter((member) => member.ownership_type === 'tenant').length
  const admins = members.filter((member) => member.role === 'admin').length

  return (
    <>
      <Navbar role={me?.role} />
      <div className="page-wrap">
        <div className="page-header">
          <h2>Flat Directory</h2>
        </div>

        <div className="alert alert-info">
          Showing <b>{members.length}</b> members in the colony directory.
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-num">{members.length}</div>
            <div className="stat-lbl">Total Members</div>
          </div>
          <div className="stat-card" style={{ borderLeftColor: '#27AE60' }}>
            <div className="stat-num">{owners}</div>
            <div className="stat-lbl">Owners</div>
          </div>
          <div className="stat-card" style={{ borderLeftColor: '#F39C12' }}>
            <div className="stat-num">{tenants}</div>
            <div className="stat-lbl">Tenants</div>
          </div>
          <div className="stat-card" style={{ borderLeftColor: '#8E44AD' }}>
            <div className="stat-num">{admins}</div>
            <div className="stat-lbl">Admins</div>
          </div>
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Flat</th>
                  <th>Name</th>
                  <th>Ownership</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id}>
                    <td><b>{member.flat_number}</b></td>
                    <td>{member.full_name}</td>
                    <td><span className={`pill pill-${member.ownership_type}`}>{member.ownership_type}</span></td>
                    <td><span className={`pill pill-${member.role}`}>{member.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
