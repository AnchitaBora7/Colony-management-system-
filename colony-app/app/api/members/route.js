import { NextResponse } from 'next/server'
import { getSessionMember, hashPassword, toPublicMember } from '@/lib/auth'
import { query } from '@/lib/db'
import { createDemoMember, listDemoMembers } from '@/lib/demo-store'

export async function GET() {
  try {
    const me = await getSessionMember()
    if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const rows = await query(
      `SELECT id, full_name, email, phone, flat_number, ownership_type, role, join_date, created_at
       FROM members
       ORDER BY join_date DESC, id DESC`
    )

    return NextResponse.json({ members: rows.map(toPublicMember) })
  } catch (error) {
    if (error?.code === 'ER_ACCESS_DENIED_ERROR') {
      const members = await listDemoMembers()
      return NextResponse.json({ members })
    }

    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request) {
  const {
    full_name,
    email,
    password,
    phone = '',
    flat_number,
    ownership_type = 'tenant',
    role = 'member',
  } = await request.json().catch(() => ({}))

  try {
    const me = await getSessionMember()
    if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (me.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    if (!full_name || !email || !password || !flat_number) {
      return NextResponse.json(
        { error: 'Full name, email, password, and flat number are required.' },
        { status: 400 }
      )
    }

    await query(
      `INSERT INTO members
        (full_name, email, password_hash, phone, flat_number, ownership_type, role)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [full_name, email, hashPassword(password), phone, flat_number, ownership_type, role]
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error?.code === 'ER_ACCESS_DENIED_ERROR') {
      await createDemoMember({
        full_name,
        email,
        password,
        phone,
        flat_number,
        ownership_type,
        role,
      })

      return NextResponse.json({ success: true })
    }

    const message = error?.code === 'ER_DUP_ENTRY'
      ? 'This email is already registered.'
      : error.message

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
