// EuroPostal API (Node.js + Express). Runs as a Vercel serverless function through
// api/index.js, and as a normal Node server locally (server/dev.js).

import express from 'express'
import {
  AuthError,
  COOKIE_NAME,
  changePassword,
  clearCookie,
  clearFailures,
  createAdmin,
  deleteAdmin,
  getCookie,
  listAdmins,
  lockedUntil,
  recordFailure,
  requireAdmin,
  sessionAdmin,
  sessionCookie,
  signIn,
  signOut,
} from './auth.js'
import { getDb } from './db.js'
import { isEmailConfigured, isValidEmail, sendContactEmail } from './email.js'
import { getMapsKey, getSettings, saveSettings } from './settings.js'
import * as ships from './shipments.js'

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', true)
app.use(express.json({ limit: '200kb' }))

app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  res.set('X-Content-Type-Options', 'nosniff')
  next()
})

// Refuse data-changing requests from other websites (alongside SameSite cookies).
app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const origin = req.headers.origin
  if (origin) {
    const host = req.headers['x-forwarded-host'] || req.headers.host
    try {
      if (new URL(origin).host !== host) return res.status(403).json({ error: 'Cross-site request blocked.' })
    } catch {
      return res.status(403).json({ error: 'Cross-site request blocked.' })
    }
  }
  if (req.method !== 'DELETE' && !req.is('application/json')) return res.status(415).json({ error: 'Expected JSON.' })
  next()
})

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

// ---------- public ----------

app.get('/api/health', wrap(async (_req, res) => {
  await getDb()
  res.json({ ok: true })
}))

app.get('/api/track/:code/invoice', wrap(async (req, res) => {
  const invoice = await ships.publicInvoice(req.params.code)
  if (!invoice) return res.status(404).json({ error: 'No shipment found for that tracking number.' })
  const { companyAddress, companyVat } = await getSettings()
  res.set('Cache-Control', 'no-store').json({ invoice, company: { companyAddress, companyVat } })
}))

app.get('/api/track/:code', wrap(async (req, res) => {
  const shipment = await ships.track(req.params.code)
  res.json({ shipment })
}))

// Public settings the site needs in the browser. A Maps JavaScript key is always visible to
// visitors' browsers, so restrict it to your domain in Google Cloud.
app.get('/api/config', wrap(async (_req, res) => {
  res.json({ googleMapsKey: await getMapsKey() })
}))

// Simple per-IP rate limit for the public contact form (5 messages per 10 minutes).
const contactHits = new Map()
const CONTACT_WINDOW_MS = 10 * 60 * 1000
const CONTACT_MAX_HITS = 5

function contactRateLimited(ip) {
  const now = Date.now()
  const recent = (contactHits.get(ip) || []).filter((t) => now - t < CONTACT_WINDOW_MS)
  if (recent.length >= CONTACT_MAX_HITS) {
    contactHits.set(ip, recent)
    return true
  }
  recent.push(now)
  contactHits.set(ip, recent)
  return false
}

app.post('/api/contact', wrap(async (req, res) => {
  // Honeypot field for bots: silently accept without sending email.
  if (req.body?.website) return res.json({ ok: true })
  if (contactRateLimited(req.ip || 'unknown')) {
    return res.status(429).json({ error: 'Too many messages sent. Please wait a few minutes and try again.' })
  }
  const name = String(req.body?.name ?? '').trim().slice(0, 120)
  const email = String(req.body?.email ?? '').trim().slice(0, 200)
  const tracking = String(req.body?.tracking ?? '').trim().slice(0, 60)
  const subject = String(req.body?.subject ?? '').trim().slice(0, 160)
  const message = String(req.body?.message ?? '').trim().slice(0, 4000)

  if (!name) return res.status(400).json({ error: 'Please enter your name.' })
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Please enter a valid email address.' })
  if (!message) return res.status(400).json({ error: 'Please enter your message.' })
  if (!isEmailConfigured()) {
    return res.status(503).json({ error: 'Email delivery is not configured yet. Please email contact@europostal.org directly.' })
  }
  await sendContactEmail({ name, email, tracking, subject, message })
  res.json({ ok: true })
}))

// ---------- admin login ----------

app.post('/api/admin/login', wrap(async (req, res) => {
  const key = `ip:${req.ip}`
  const until = await lockedUntil(key)
  if (until) {
    const mins = Math.ceil((until.getTime() - Date.now()) / 60000)
    return res.status(429).json({ error: `Too many failed attempts. Try again in ${mins} minute${mins > 1 ? 's' : ''}.` })
  }
  const result = await signIn(req.body?.email, req.body?.password, req)
  if (!result) {
    await recordFailure(key)
    return res.status(401).json({ error: 'Wrong email or password.' })
  }
  await clearFailures(key)
  res.set('Set-Cookie', sessionCookie(result.token, req))
  res.json({ user: { id: result.admin.id, email: result.admin.email } })
}))

app.get('/api/admin/me', wrap(async (req, res) => {
  const admin = await sessionAdmin(getCookie(req, COOKIE_NAME))
  res.json({ user: admin ? { id: admin.id, email: admin.email } : null })
}))

app.post('/api/admin/logout', wrap(async (req, res) => {
  await signOut(getCookie(req, COOKIE_NAME))
  res.set('Set-Cookie', clearCookie())
  res.json({ ok: true })
}))

// Everything below needs a signed-in admin.
app.use('/api/admin', requireAdmin)

// ---------- admin accounts ----------

app.get('/api/admin/admins', wrap(async (_req, res) => res.json({ admins: await listAdmins() })))
app.post('/api/admin/admins', wrap(async (req, res) => res.status(201).json({ admin: await createAdmin(req.body?.email, req.body?.password) })))
app.delete('/api/admin/admins/:id', wrap(async (req, res) => {
  await deleteAdmin(req.params.id, req.admin.id)
  res.json({ ok: true })
}))
app.post('/api/admin/password', wrap(async (req, res) => {
  await changePassword(req.admin.id, req.body?.currentPassword, req.body?.newPassword, getCookie(req, COOKIE_NAME))
  res.json({ ok: true })
}))

// ---------- settings ----------

app.get('/api/admin/settings', wrap(async (_req, res) => res.json({ settings: await getSettings() })))
app.put('/api/admin/settings', wrap(async (req, res) => res.json({ settings: await saveSettings(req.body) })))

// ---------- shipments ----------

app.get('/api/admin/shipments', wrap(async (_req, res) => res.json({ shipments: await ships.listShipments() })))
app.post('/api/admin/shipments', wrap(async (req, res) => res.status(201).json({ shipment: await ships.createShipment(req.body) })))
app.get('/api/admin/shipments/:id', wrap(async (req, res) => res.json({ shipment: await ships.getShipment(req.params.id) })))
app.put('/api/admin/shipments/:id', wrap(async (req, res) => res.json({ shipment: await ships.updateShipment(req.params.id, req.body) })))
app.put('/api/admin/shipments/:id/route', wrap(async (req, res) => res.json({ shipment: await ships.setRoute(req.params.id, req.body?.route_km) })))
app.put('/api/admin/shipments/:id/remark', wrap(async (req, res) => res.json({ shipment: await ships.setRemark(req.params.id, req.body?.remark) })))
app.delete('/api/admin/shipments/:id', wrap(async (req, res) => {
  await ships.deleteShipment(req.params.id)
  res.json({ ok: true })
}))

app.get('/api/admin/shipments/:id/events', wrap(async (req, res) => res.json({ events: await ships.listEvents(req.params.id) })))
app.post('/api/admin/shipments/:id/events', wrap(async (req, res) => res.status(201).json({ event: await ships.addEvent(req.params.id, req.body) })))
app.put('/api/admin/events/:id', wrap(async (req, res) => res.json({ event: await ships.updateEvent(req.params.id, req.body) })))
app.delete('/api/admin/events/:id', wrap(async (req, res) => {
  await ships.deleteEvent(req.params.id)
  res.json({ ok: true })
}))

// ---------- shipment types ----------

app.get('/api/admin/types', wrap(async (_req, res) => res.json({ types: await ships.listTypes() })))
app.post('/api/admin/types', wrap(async (req, res) => res.status(201).json({ type: await ships.addType(req.body?.name) })))
app.put('/api/admin/types/:id', wrap(async (req, res) => {
  await ships.renameType(req.params.id, req.body?.name)
  res.json({ ok: true })
}))
app.delete('/api/admin/types/:id', wrap(async (req, res) => {
  await ships.deleteType(req.params.id)
  res.json({ ok: true })
}))

// ---------- errors ----------

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }))

app.use((err, _req, res, _next) => {
  if (err instanceof AuthError || err instanceof ships.ValidationError || (err?.status === 400 && err.message)) return res.status(err.status).json({ error: err.message })
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' })
  console.error('[api]', err)
  const dbMissing = /DATABASE_URL/.test(String(err?.message))
  res.status(500).json({ error: dbMissing ? err.message : 'Something went wrong on the server. Please try again.' })
})

export default app
