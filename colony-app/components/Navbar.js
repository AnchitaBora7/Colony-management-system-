'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

export default function Navbar({ role }) {
  const router = useRouter()
  const pathname = usePathname()

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  const nav = (href, label) => (
    <Link href={href} className={`nav-btn${pathname === href ? ' active' : ''}`}>
      {label}
    </Link>
  )

  return (
    <nav className="navbar">
      <h1>Colony Membership System</h1>
      <div className="nav-links">
        {nav('/dashboard', 'Dashboard')}
        {role === 'admin' && nav('/admin', 'Members')}
        {nav('/map', 'Directory')}
        {role === 'admin' && nav('/register', '+ Register')}
        <button className="nav-btn danger" onClick={logout}>Logout</button>
      </div>
    </nav>
  )
}
