'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    async function checkSession() {
      const response = await fetch('/api/auth/me', { cache: 'no-store' })
      router.replace(response.ok ? '/dashboard' : '/login')
    }

    checkSession()
  }, [router])

  return (
    <div className="loading-page">
      <div className="spinner" />
      <p>Loading...</p>
    </div>
  )
}
