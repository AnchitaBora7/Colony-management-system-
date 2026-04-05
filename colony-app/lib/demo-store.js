import { promises as fs } from 'fs'
import path from 'path'
import { hashPassword, toPublicMember, verifyPassword } from '@/lib/auth'

const dataDir = path.join(process.cwd(), 'data')
const demoMembersPath = path.join(dataDir, 'demo-members.json')

async function ensureStore() {
  await fs.mkdir(dataDir, { recursive: true })

  try {
    await fs.access(demoMembersPath)
  } catch {
    await fs.writeFile(demoMembersPath, '[]', 'utf8')
  }
}

async function readMembers() {
  await ensureStore()
  const raw = await fs.readFile(demoMembersPath, 'utf8')
  return JSON.parse(raw)
}

async function writeMembers(members) {
  await ensureStore()
  await fs.writeFile(demoMembersPath, JSON.stringify(members, null, 2), 'utf8')
}

export async function listDemoMembers() {
  const members = await readMembers()
  return members.map(toPublicMember)
}

export async function findDemoMemberByEmail(email) {
  const members = await readMembers()
  return members.find((member) => member.email.toLowerCase() === email.toLowerCase()) || null
}

export async function createDemoMember({
  full_name,
  email,
  password,
  phone = '',
  flat_number,
  ownership_type = 'tenant',
  role = 'member',
}) {
  const members = await readMembers()

  if (members.some((member) => member.email.toLowerCase() === email.toLowerCase())) {
    const error = new Error('This email is already registered.')
    error.code = 'ER_DUP_ENTRY'
    throw error
  }

  const member = {
    id: members.length ? Math.max(...members.map((item) => Number(item.id) || 0)) + 1 : 1,
    full_name,
    email,
    password_hash: hashPassword(password),
    phone,
    flat_number,
    ownership_type,
    role,
    join_date: new Date().toISOString().slice(0, 10),
    created_at: new Date().toISOString(),
  }

  members.push(member)
  await writeMembers(members)

  return toPublicMember(member)
}

export async function authenticateDemoMember(email, password) {
  const member = await findDemoMemberByEmail(email)
  if (!member || !verifyPassword(password, member.password_hash)) {
    return null
  }

  return toPublicMember(member)
}

export async function updateDemoMember(id, updates) {
  const members = await readMembers()
  const index = members.findIndex((member) => String(member.id) === String(id))
  if (index === -1) return null

  members[index] = { ...members[index], ...updates }
  await writeMembers(members)

  return toPublicMember(members[index])
}

export async function deleteDemoMember(id) {
  const members = await readMembers()
  const filtered = members.filter((member) => String(member.id) !== String(id))
  await writeMembers(filtered)
}
