import { cookies } from 'next/headers'
import crypto from 'crypto'
import { query } from '@/lib/db'

const COOKIE_NAME = 'colony_session'
const SESSION_MAX_AGE = 60 * 60 * 24 * 7

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET

  if (!secret) {
    throw new Error('Missing AUTH_SECRET in .env.local')
  }

  return secret
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password, storedValue = '') {
  const [salt, storedHash] = storedValue.split(':')
  if (!salt || !storedHash) return false

  const hash = crypto.scryptSync(password, salt, 64)
  const storedBuffer = Buffer.from(storedHash, 'hex')

  return storedBuffer.length === hash.length && crypto.timingSafeEqual(storedBuffer, hash)
}

function signPayload(payload) {
  return crypto.createHmac('sha256', getAuthSecret()).update(payload).digest('base64url')
}

function createSessionToken(member) {
  const payload = Buffer.from(
    JSON.stringify({
      id: member.id,
      full_name: member.full_name,
      email: member.email,
      phone: member.phone || '',
      flat_number: member.flat_number || 'A-101',
      ownership_type: member.ownership_type || 'tenant',
      role: member.role,
      join_date: member.join_date || new Date().toISOString().slice(0, 10),
      created_at: member.created_at || new Date().toISOString(),
      exp: Date.now() + SESSION_MAX_AGE * 1000,
    })
  ).toString('base64url')

  return `${payload}.${signPayload(payload)}`
}

function readSessionToken(token) {
  if (!token || !token.includes('.')) return null

  const [payload, signature] = token.split('.')
  if (signPayload(payload) !== signature) return null

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (!session?.id || session.exp < Date.now()) return null
    return session
  } catch {
    return null
  }
}

export function setSessionCookie(member) {
  cookies().set(COOKIE_NAME, createSessionToken(member), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })
}

export function clearSessionCookie() {
  cookies().set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
}

export function toPublicMember(member) {
  if (!member) return null

  return {
    id: member.id,
    full_name: member.full_name,
    email: member.email,
    phone: member.phone,
    flat_number: member.flat_number,
    ownership_type: member.ownership_type,
    role: member.role,
    join_date: member.join_date,
    created_at: member.created_at,
  }
}

export async function getSessionMember() {
  const token = cookies().get(COOKIE_NAME)?.value
  const session = readSessionToken(token)
  if (!session) return null

  try {
    const members = await query(
      `SELECT id, full_name, email, phone, flat_number, ownership_type, role, join_date, created_at
       FROM members
       WHERE id = ?`,
      [session.id]
    )

    return toPublicMember(members[0]) || toPublicMember(session)
  } catch {
    return toPublicMember(session)
  }
}
