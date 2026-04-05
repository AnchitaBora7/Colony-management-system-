import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { setSessionCookie, toPublicMember, verifyPassword } from '@/lib/auth'
import { authenticateDemoMember } from '@/lib/demo-store'

export async function POST(request) {
  const { email, password } = await request.json().catch(() => ({}))

  try {
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    const rows = await query('SELECT * FROM members WHERE email = ?', [email])
    const member = rows[0]

    if (!member || !verifyPassword(password, member.password_hash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
    }

    setSessionCookie(member)

    return NextResponse.json({ member: toPublicMember(member) })
  } catch (error) {
    if (error?.code === 'ER_ACCESS_DENIED_ERROR') {
      const demoMember = await authenticateDemoMember(email || '', password || '')
      if (!demoMember) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
      }

      setSessionCookie(demoMember)
      return NextResponse.json({ member: toPublicMember(demoMember) })
    }

    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
