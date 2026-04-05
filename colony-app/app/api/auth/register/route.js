import { NextResponse } from 'next/server'
import { hashPassword } from '@/lib/auth'
import { query } from '@/lib/db'
import { createDemoMember } from '@/lib/demo-store'

export async function POST(request) {
  const {
    full_name,
    email,
    password,
    phone = '',
    flat_number,
    ownership_type = 'tenant',
  } = await request.json().catch(() => ({}))

  try {
    if (!full_name || !email || !password || !flat_number) {
      return NextResponse.json({ error: 'Please fill all required fields.' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 })
    }

    await query(
      `INSERT INTO members
        (full_name, email, password_hash, phone, flat_number, ownership_type, role)
       VALUES (?, ?, ?, ?, ?, ?, 'member')`,
      [full_name, email, hashPassword(password), phone, flat_number, ownership_type]
    )

    return NextResponse.json({
      success: true,
      message: 'Registered successfully. You can log in now.',
    })
  } catch (error) {
    if (error?.code === 'ER_ACCESS_DENIED_ERROR') {
      await createDemoMember({
        full_name,
        email,
        password,
        phone,
        flat_number,
        ownership_type,
      })

      return NextResponse.json({
        success: true,
        message: 'Registered in demo mode. You can log in now.',
      })
    }

    const message = error?.code === 'ER_DUP_ENTRY'
      ? 'This email is already registered.'
      : error.message

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
