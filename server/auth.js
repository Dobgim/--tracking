// Admin accounts and logins, all kept in the database:
//   admins          email + scrypt password hash
//   admin_sessions  one row per signed-in browser (only a hash of the cookie token is stored)
//   login_attempts  failed-login counter per IP, to slow down password guessing
//
// The first admin is created from ADMIN_EMAIL + ADMIN_PASSWORD when the admins table is
// empty, or with `npm run admin:create -- <email> <password>`.

import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { query } from './db.js'

const scrypt = promisify(scryptCb)

export const COOKIE_NAME = 'ep_admin_session'
const SESSION_DAYS = 7
const MAX_FAILURES = 5
const WINDOW_MINUTES = 15
const LOCK_MINUTES = 15
export const MIN_PASSWORD_LENGTH = 8

export class AuthError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

// ---------- passwords ----------

export async function hashPassword(password) {
  const N = 16384, r = 8, p = 1
  const salt = randomBytes(16)
  const key = await scrypt(password, salt, 64, { N, r, p })
  return ['scrypt', N, r, p, salt.toString('base64url'), Buffer.from(key).toString('base64url')].join('$')
}

export async function verifyPassword(password, stored) {
  const parts = String(stored || '').split('$')
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false
  const [, N, r, p, saltB64, hashB64] = parts
  const expected = Buffer.from(hashB64, 'base64url')
  const key = await scrypt(password, Buffer.from(saltB64, 'base64url'), expected.length, { N: Number(N), r: Number(r), p: Number(p) })
  return timingSafeEqual(Buffer.from(key), expected)
}

// A fixed hash to compare against when the email is unknown, so timing does not reveal which emails exist.
const DUMMY_HASH = 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$' + 'A'.repeat(86)

export function passwordProblem(password) {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) return `The password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  if (password.length > 200) return 'The password is too long (200 characters at most).'
  return null
}

const normEmail = (e) => String(e || '').trim().toLowerCase()
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 200

// ---------- admin accounts ----------

export async function createAdmin(email, password) {
  const e = normEmail(email)
  if (!isEmail(e)) throw new AuthError('Enter a valid email address.')
  const problem = passwordProblem(password)
  if (problem) throw new AuthError(problem)
  const id = crypto.randomUUID()
  try {
    await query('INSERT INTO admins (id, email, password_hash) VALUES ($1, $2, $3)', [id, e, await hashPassword(password)])
  } catch (err) {
    if (err.code === '23505' || /unique|duplicate/i.test(err.message)) throw new AuthError(`${e} is already an admin.`)
    throw err
  }
  return { id, email: e }
}

/** Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD if there is no admin yet. */
let bootstrapped = false
export async function ensureFirstAdmin() {
  if (bootstrapped) return
  const { rows } = await query('SELECT count(*)::int AS n FROM admins')
  if (rows[0].n === 0 && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    await createAdmin(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD).catch((err) => {
      if (!(err instanceof AuthError)) throw err
      console.warn(`[auth] Could not create the first admin: ${err.message}`)
    })
  }
  bootstrapped = true
}

export async function listAdmins() {
  const { rows } = await query('SELECT id, email, created_at, last_login_at FROM admins ORDER BY created_at')
  return rows
}

export async function deleteAdmin(id, currentId) {
  if (id === currentId) throw new AuthError('You cannot remove your own account.')
  const { rows } = await query('SELECT count(*)::int AS n FROM admins')
  if (rows[0].n <= 1) throw new AuthError('At least one admin must remain.')
  await query('DELETE FROM admins WHERE id = $1', [id])
}

export async function changePassword(adminId, currentPassword, newPassword, keepToken) {
  const { rows } = await query('SELECT password_hash FROM admins WHERE id = $1', [adminId])
  if (!rows[0] || !(await verifyPassword(String(currentPassword || ''), rows[0].password_hash))) throw new AuthError('Your current password is not correct.')
  const problem = passwordProblem(newPassword)
  if (problem) throw new AuthError(problem)
  await query('UPDATE admins SET password_hash = $1 WHERE id = $2', [await hashPassword(newPassword), adminId])
  // sign out every other browser
  await query('DELETE FROM admin_sessions WHERE admin_id = $1 AND token_hash <> $2', [adminId, tokenHash(keepToken)])
}

// ---------- sessions ----------

const tokenHash = (token) => createHash('sha256').update(String(token || '')).digest('hex')

export async function signIn(email, password, req) {
  await ensureFirstAdmin()
  const { rows } = await query('SELECT id, email, password_hash FROM admins WHERE email = $1', [normEmail(email)])
  const admin = rows[0]
  const ok = await verifyPassword(String(password || ''), admin?.password_hash ?? DUMMY_HASH)
  if (!admin || !ok) return null
  const token = randomBytes(32).toString('base64url')
  await query(
    `INSERT INTO admin_sessions (token_hash, admin_id, expires_at, ip, user_agent)
     VALUES ($1, $2, now() + interval '${SESSION_DAYS} days', $3, $4)`,
    [tokenHash(token), admin.id, String(req.ip || ''), String(req.headers['user-agent'] || '').slice(0, 300)],
  )
  await query('UPDATE admins SET last_login_at = now() WHERE id = $1', [admin.id])
  // tidy up expired sessions now and then
  await query('DELETE FROM admin_sessions WHERE expires_at < now()')
  return { token, admin: { id: admin.id, email: admin.email } }
}

export async function sessionAdmin(token) {
  if (!token) return null
  const { rows } = await query(
    `SELECT a.id, a.email FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [tokenHash(token)],
  )
  return rows[0] ?? null
}

export async function signOut(token) {
  if (token) await query('DELETE FROM admin_sessions WHERE token_hash = $1', [tokenHash(token)])
}

export function getCookie(req, name) {
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=')
    if (i > -1 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim())
  }
  return null
}

export function sessionCookie(token, req) {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.VERCEL ? '; Secure' : ''
  return `${COOKIE_NAME}=${token}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}${secure}`
}

export const clearCookie = () => `${COOKIE_NAME}=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0`

/** Express middleware: only signed-in admins get past. */
export async function requireAdmin(req, res, next) {
  try {
    const admin = await sessionAdmin(getCookie(req, COOKIE_NAME))
    if (!admin) return res.status(401).json({ error: 'Please sign in again.' })
    req.admin = admin
    next()
  } catch (err) {
    next(err)
  }
}

// ---------- login throttling ----------

export async function lockedUntil(key) {
  const { rows } = await query('SELECT locked_until FROM login_attempts WHERE key = $1', [key])
  const until = rows[0]?.locked_until ? new Date(rows[0].locked_until) : null
  return until && until > new Date() ? until : null
}

export async function recordFailure(key) {
  await query(
    `INSERT INTO login_attempts (key, failures, window_start) VALUES ($1, 1, now())
     ON CONFLICT (key) DO UPDATE SET
       failures = CASE WHEN login_attempts.window_start < now() - interval '${WINDOW_MINUTES} minutes' THEN 1 ELSE login_attempts.failures + 1 END,
       window_start = CASE WHEN login_attempts.window_start < now() - interval '${WINDOW_MINUTES} minutes' THEN now() ELSE login_attempts.window_start END`,
    [key],
  )
  await query(
    `UPDATE login_attempts SET locked_until = now() + interval '${LOCK_MINUTES} minutes', failures = 0, window_start = now()
     WHERE key = $1 AND failures >= ${MAX_FAILURES}`,
    [key],
  )
}

export const clearFailures = (key) => query('DELETE FROM login_attempts WHERE key = $1', [key])
