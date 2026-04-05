import { NextResponse } from 'next/server'
import { getSessionMember } from '@/lib/auth'
import { query } from '@/lib/db'
import { deleteDemoMember, updateDemoMember } from '@/lib/demo-store'

export async function PUT(request, { params }) {
  const { full_name, phone, flat_number, ownership_type, role } = await request.json().catch(() => ({}))

  try {
    const me = await getSessionMember()
    if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (me.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    await query(
      `UPDATE members
       SET full_name = ?, phone = ?, flat_number = ?, ownership_type = ?, role = ?
       WHERE id = ?`,
      [full_name, phone, flat_number, ownership_type, role, params.id]
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error?.code === 'ER_ACCESS_DENIED_ERROR') {
      await updateDemoMember(params.id, { full_name, phone, flat_number, ownership_type, role })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(_request, { params }) {
  try {
    const me = await getSessionMember()
    if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (me.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    await query('DELETE FROM members WHERE id = ?', [params.id])

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error?.code === 'ER_ACCESS_DENIED_ERROR') {
      await deleteDemoMember(params.id)
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
