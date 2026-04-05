import { NextResponse } from 'next/server'
import { getSessionMember } from '@/lib/auth'

export async function GET() {
  try {
    const member = await getSessionMember()

    if (!member) {
      return NextResponse.json({ member: null }, { status: 401 })
    }

    return NextResponse.json({ member })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
