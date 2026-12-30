// Shipments, tracking history and shipment types.

import { randomInt } from 'node:crypto'
import { query } from './db.js'
import { sendShipmentCreatedEmails, sendShipmentStatusEmail } from './email.js'
import { MODE_SPEED, MOVING, TRANSPORT_MODES, liveProgress, modeForType, nextMovement } from './movement.js'

export class ValidationError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

export const STATUSES = ['Pending', 'Processing', 'Picked Up', 'In Transit', 'Customs Clearance', 'Out for Delivery', 'Delivered', 'On Hold', 'Delayed', 'Returned', 'Cancelled']
const SERVICE_LEVELS = ['Standard', 'Express', 'Priority']
const PAYMENT_STATUSES = ['Unpaid', 'Paid', 'Partially paid', 'Refunded']

const str = (v, max = 500) => String(v ?? '').trim().slice(0, max)
const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v ?? '')) ? String(v) : '')
const place = (city, country) => [city, country].filter(Boolean).join(', ')
const money = (v) => {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null
}
const party = (p = {}) => ({ name: str(p.name, 200), email: str(p.email, 200), phone: str(p.phone, 60), address: str(p.address, 500) })
export const normalizeTracking = (s) => String(s ?? '').toUpperCase().replace(/\s+/g, '')

function newTrackingNumber() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 7; i++) s += chars[randomInt(chars.length)]
  return `EP-${new Date().getFullYear()}-${s}`
}

/** Cleans and checks what the admin form sent. */
function clean(input = {}) {
  const status = STATUSES.includes(input.status) ? input.status : 'Pending'
  const weight = input.weight_kg === null || input.weight_kg === '' || input.weight_kg === undefined ? null : Number(input.weight_kg)
  const s = {
    tracking_number: normalizeTracking(input.tracking_number),
    status,
    shipment_type: str(input.shipment_type, 60),
    service_level: SERVICE_LEVELS.includes(input.service_level) ? input.service_level : 'Standard',
    transport_mode: TRANSPORT_MODES.includes(input.transport_mode) ? input.transport_mode : modeForType(input.shipment_type),
    quantity: Math.max(1, Math.floor(Number(input.quantity) || 1)),
    weight_kg: weight != null && Number.isFinite(weight) && weight >= 0 ? weight : null,
    origin_country: str(input.origin_country, 90),
    origin_city: str(input.origin_city, 90),
    destination_country: str(input.destination_country, 90),
    destination_city: str(input.destination_city, 90),
    current_location: str(input.current_location, 200),
    progress: Math.min(100, Math.max(0, Math.round(Number(input.progress) || 0))),
    sender: party(input.sender),
    receiver: party(input.receiver),
    pickup_date: date(input.pickup_date),
    estimated_delivery: date(input.estimated_delivery),
    delivered_date: date(input.delivered_date),
    currency: /^[A-Z]{3}$/.test(String(input.currency ?? '')) ? input.currency : 'EUR',
    shipping_cost: money(input.shipping_cost),
    insurance_cost: money(input.insurance_cost),
    customs_cost: money(input.customs_cost),
    other_cost: money(input.other_cost),
    tax_rate: (() => {
      const t = money(input.tax_rate)
      return t != null && t <= 100 ? t : null
    })(),
    payment_status: PAYMENT_STATUSES.includes(input.payment_status) ? input.payment_status : 'Unpaid',
    payment_method: str(input.payment_method, 40),
    invoice_note: str(input.invoice_note, 1000),
    public_note: str(input.public_note, 2000),
    internal_note: str(input.internal_note, 4000),
    remark: str(input.remark, 4000),
  }
  s.progress_manual = input.progress_manual === true
  s.origin = place(s.origin_city, s.origin_country)
  s.destination = place(s.destination_city, s.destination_country)
  if (!s.origin_country || !s.origin_city) throw new ValidationError('Enter the origin country and city.')
  if (!s.destination_country || !s.destination_city) throw new ValidationError('Enter the destination country and city.')
  if (!s.shipment_type) throw new ValidationError('Choose a shipment type.')
  if (s.tracking_number && !/^[A-Z0-9-]{4,40}$/.test(s.tracking_number)) throw new ValidationError('Tracking number must be 4–40 letters, digits or dashes.')
  return s
}

const COLUMNS = ['tracking_number', 'status', 'shipment_type', 'service_level', 'transport_mode', 'move_from', 'moving_since', 'route_km', 'quantity', 'weight_kg', 'origin_country', 'origin_city', 'destination_country', 'destination_city', 'origin', 'destination', 'current_location', 'progress', 'sender', 'receiver', 'pickup_date', 'estimated_delivery', 'delivered_date', 'currency', 'shipping_cost', 'insurance_cost', 'customs_cost', 'other_cost', 'tax_rate', 'payment_status', 'payment_method', 'invoice_note', 'public_note', 'internal_note', 'remark']

const iso = (v) => (v instanceof Date ? v.toISOString() : v)
const num = (v) => (v == null ? null : Number(v))
/** Rows as the API returns them: progress is the live value, worked out when it is read. */
const fromRow = (r) =>
  r && {
    ...r,
    route_km: num(r.route_km),
    move_from: Number(r.move_from ?? r.progress ?? 0),
    moving_since: r.moving_since ? iso(r.moving_since) : null,
    progress: Math.round(liveProgress({ ...r, moving_since: r.moving_since ? iso(r.moving_since) : null }) * 100) / 100,
    speed_kmh: MODE_SPEED[r.transport_mode] ?? MODE_SPEED.Road,
    server_time: new Date().toISOString(),
    weight_kg: num(r.weight_kg),
    shipping_cost: num(r.shipping_cost),
    insurance_cost: num(r.insurance_cost),
    customs_cost: num(r.customs_cost),
    other_cost: num(r.other_cost),
    tax_rate: num(r.tax_rate),
    created_at: iso(r.created_at),
    updated_at: iso(r.updated_at),
  }
const eventRow = (e) => ({ ...e, date: iso(e.date) })

async function trackingTaken(t, exceptId = '') {
  const { rows } = await query('SELECT 1 FROM shipments WHERE tracking_number = $1 AND id <> $2', [t, exceptId])
  return rows.length > 0
}

async function addEventRow(shipmentId, e) {
  const { rows } = await query(
    'INSERT INTO shipment_events (id, shipment_id, date, status, location, note) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [crypto.randomUUID(), shipmentId, e.date || new Date().toISOString(), e.status, str(e.location, 200), str(e.note, 500)],
  )
  return eventRow(rows[0])
}

// ---------- shipments ----------

export async function listShipments() {
  const { rows } = await query('SELECT * FROM shipments ORDER BY updated_at DESC')
  return rows.map(fromRow)
}

export async function getShipment(id) {
  const { rows } = await query('SELECT * FROM shipments WHERE id = $1', [id])
  return fromRow(rows[0]) ?? null
}

export async function createShipment(input) {
  const s = clean(input)
  if (s.tracking_number) {
    if (await trackingTaken(s.tracking_number)) throw new ValidationError(`Tracking number ${s.tracking_number} is already used by another shipment.`)
  } else {
    do s.tracking_number = newTrackingNumber()
    while (await trackingTaken(s.tracking_number))
  }
  if (s.status === 'Delivered' && !s.delivered_date) s.delivered_date = new Date().toISOString().slice(0, 10)
  // The location is set by tracking updates; a new shipment starts where it was sent from.
  if (!s.current_location) s.current_location = s.status === 'Delivered' ? s.destination : s.origin
  s.route_km = null
  Object.assign(s, nextMovement(null, { status: s.status, manual: s.progress_manual ? s.progress : null }))
  const id = crypto.randomUUID()
  const values = COLUMNS.map((c) => (c === 'sender' || c === 'receiver' ? JSON.stringify(s[c]) : s[c]))
  const { rows } = await query(
    `INSERT INTO shipments (id, ${COLUMNS.join(', ')}) VALUES ($1, ${COLUMNS.map((_, i) => `$${i + 2}`).join(', ')}) RETURNING *`,
    [id, ...values],
  )
  await addEventRow(id, { status: s.status, location: s.current_location || s.origin, note: 'Shipment created' })
  const created = fromRow(rows[0])
  try {
    await sendShipmentCreatedEmails(created)
  } catch (err) {
    console.error('[email] Error sending shipment created email:', err)
  }
  return created
}

export async function updateShipment(id, input) {
  const old = await getShipment(id)
  if (!old) throw new ValidationError('Shipment not found.', 404)
  const s = clean(input)
  if (!s.tracking_number) s.tracking_number = old.tracking_number
  if (await trackingTaken(s.tracking_number, id)) throw new ValidationError(`Tracking number ${s.tracking_number} is already used by another shipment.`)
  if (s.status === 'Delivered' && !s.delivered_date) s.delivered_date = new Date().toISOString().slice(0, 10)
  const routeChanged = s.origin !== old.origin || s.destination !== old.destination
  s.route_km = routeChanged ? null : old.route_km
  Object.assign(s, nextMovement(old, { status: s.status, manual: s.progress_manual ? s.progress : null, routeChanged }))
  const values = COLUMNS.map((c) => (c === 'sender' || c === 'receiver' ? JSON.stringify(s[c]) : s[c]))
  const { rows } = await query(
    `UPDATE shipments SET ${COLUMNS.map((c, i) => `${c} = $${i + 2}`).join(', ')}, updated_at = now() WHERE id = $1 RETURNING *`,
    [id, ...values],
  )
  const updated = fromRow(rows[0])
  if (s.status !== old.status) {
    await addEventRow(id, { status: s.status, location: s.current_location, note: `Status updated to ${s.status}` })
    try {
      await sendShipmentStatusEmail(updated, old.status, `Status updated to ${s.status}`)
    } catch (err) {
      console.error('[email] Error sending shipment status email:', err)
    }
  }
  return updated
}

/** The straight-line length of the route in km, measured by the admin's map. */
export async function setRoute(id, km) {
  const n = Number(km)
  if (!Number.isFinite(n) || n <= 0 || n > 25000) throw new ValidationError('Invalid route length.')
  const old = await getShipment(id)
  if (!old) throw new ValidationError('Shipment not found.', 404)
  // Re-anchor the movement so the package does not jump when the length becomes known.
  const m = MOVING.includes(old.status) && old.moving_since ? { move_from: old.progress, moving_since: new Date().toISOString() } : { move_from: old.move_from, moving_since: old.moving_since }
  await query('UPDATE shipments SET route_km = $2, move_from = $3, moving_since = $4 WHERE id = $1', [id, Math.round(n * 10) / 10, m.move_from, m.moving_since])
  return getShipment(id)
}

export async function setRemark(id, remark) {
  const old = await getShipment(id)
  if (!old) throw new ValidationError('Shipment not found.', 404)
  await query('UPDATE shipments SET remark = $2, updated_at = now() WHERE id = $1', [id, str(remark, 4000)])
  return getShipment(id)
}

export async function deleteShipment(id) {
  await query('DELETE FROM shipments WHERE id = $1', [id])
}

// ---------- tracking history ----------

export async function listEvents(shipmentId) {
  const { rows } = await query('SELECT * FROM shipment_events WHERE shipment_id = $1 ORDER BY date DESC', [shipmentId])
  return rows.map(eventRow)
}

function cleanEvent(input = {}) {
  const d = new Date(input.date)
  if (Number.isNaN(d.getTime())) throw new ValidationError('Enter a valid date and time.')
  if (!STATUSES.includes(input.status)) throw new ValidationError('Choose a status.')
  return { date: d.toISOString(), status: input.status, location: str(input.location, 200), note: str(input.note, 500) }
}

/** A new update that is the newest entry also moves the shipment to that status and location. */
export async function addEvent(shipmentId, input) {
  const s = await getShipment(shipmentId)
  if (!s) throw new ValidationError('Shipment not found.', 404)
  const e = cleanEvent(input)
  const ev = await addEventRow(shipmentId, e)
  const { rows } = await query('SELECT 1 FROM shipment_events WHERE shipment_id = $1 AND id <> $2 AND date > $3', [shipmentId, ev.id, e.date])
  if (rows.length === 0) {
    const m = nextMovement(s, { status: e.status })
    const delivered = e.status === 'Delivered' && !s.delivered_date ? e.date.slice(0, 10) : s.delivered_date
    await query(
      'UPDATE shipments SET status = $2, current_location = $3, progress = $4, move_from = $5, moving_since = $6, delivered_date = $7, updated_at = now() WHERE id = $1',
      [shipmentId, e.status, e.location || s.current_location, m.progress, m.move_from, m.moving_since, delivered],
    )
    if (e.status !== s.status) {
      const updated = await getShipment(shipmentId)
      if (updated) {
        try {
          await sendShipmentStatusEmail(updated, s.status, e.note || `Status updated to ${e.status}`)
        } catch (err) {
          console.error('[email] Error sending tracking event status email:', err)
        }
      }
    }
  } else {
    await query('UPDATE shipments SET updated_at = now() WHERE id = $1', [shipmentId])
  }
  return ev
}

export async function updateEvent(id, input) {
  const e = cleanEvent(input)
  const { rows } = await query('UPDATE shipment_events SET date = $2, status = $3, location = $4, note = $5 WHERE id = $1 RETURNING *', [id, e.date, e.status, e.location, e.note])
  if (!rows[0]) throw new ValidationError('Tracking update not found.', 404)
  return eventRow(rows[0])
}

export async function deleteEvent(id) {
  await query('DELETE FROM shipment_events WHERE id = $1', [id])
}

// ---------- shipment types ----------

export async function listTypes() {
  const { rows } = await query(
    `SELECT t.id, t.name, (SELECT count(*)::int FROM shipments s WHERE s.shipment_type = t.name) AS count
     FROM shipment_types t ORDER BY t.name`,
  )
  return rows
}

async function typeNameTaken(name, exceptId = '') {
  const { rows } = await query('SELECT 1 FROM shipment_types WHERE lower(name) = lower($1) AND id <> $2', [name, exceptId])
  return rows.length > 0
}

export async function addType(name) {
  const n = str(name, 60)
  if (!n) throw new ValidationError('Enter a name.')
  if (await typeNameTaken(n)) throw new ValidationError(`“${n}” already exists.`)
  const { rows } = await query('INSERT INTO shipment_types (id, name) VALUES ($1, $2) RETURNING id, name', [crypto.randomUUID(), n])
  return rows[0]
}

export async function renameType(id, name) {
  const n = str(name, 60)
  if (!n) throw new ValidationError('Enter a name.')
  const { rows } = await query('SELECT name FROM shipment_types WHERE id = $1', [id])
  if (!rows[0]) throw new ValidationError('Type not found.', 404)
  if (await typeNameTaken(n, id)) throw new ValidationError(`“${n}” already exists.`)
  await query('UPDATE shipment_types SET name = $2 WHERE id = $1', [id, n])
  await query('UPDATE shipments SET shipment_type = $2 WHERE shipment_type = $1', [rows[0].name, n])
}

export async function deleteType(id) {
  const { rows } = await query('SELECT name FROM shipment_types WHERE id = $1', [id])
  if (!rows[0]) return
  const used = await query('SELECT count(*)::int AS n FROM shipments WHERE shipment_type = $1', [rows[0].name])
  const n = used.rows[0].n
  if (n) throw new ValidationError(`“${rows[0].name}” is used by ${n} shipment${n > 1 ? 's' : ''}. Change those shipments first.`)
  await query('DELETE FROM shipment_types WHERE id = $1', [id])
}

// ---------- public tracking ----------

/** What a visitor sees on /track: no sender contact details or internal notes. */
export async function track(code) {
  const { rows } = await query('SELECT * FROM shipments WHERE tracking_number = $1', [normalizeTracking(code)])
  const s = fromRow(rows[0])
  if (!s) return null
  const events = await listEvents(s.id)
  return {
    tracking_number: s.tracking_number,
    status: s.status,
    shipment_type: s.shipment_type,
    service_level: s.service_level,
    quantity: s.quantity,
    weight_kg: s.weight_kg,
    origin_country: s.origin_country,
    origin_city: s.origin_city,
    destination_country: s.destination_country,
    destination_city: s.destination_city,
    current_location: s.current_location,
    progress: s.progress,
    transport_mode: s.transport_mode,
    speed_kmh: s.speed_kmh,
    route_km: s.route_km,
    move_from: s.move_from,
    moving_since: s.moving_since,
    server_time: s.server_time,
    sender_name: s.sender.name ?? '',
    sender_address: s.sender.address ?? '',
    sender_phone: s.sender.phone ?? '',
    sender_email: s.sender.email ?? '',
    receiver_name: s.receiver.name ?? '',
    receiver_address: s.receiver.address ?? '',
    receiver_phone: s.receiver.phone ?? '',
    receiver_email: s.receiver.email ?? '',
    pickup_date: s.pickup_date,
    estimated_delivery: s.estimated_delivery,
    delivered_date: s.delivered_date,
    public_note: s.public_note,
    remark: s.remark,
    updated_at: s.updated_at,
    events: events.map(({ date, status, location, note }) => ({ date, status, location, note })),
  }
}

/**
 * Invoice for the customer, opened from /track with the tracking number. Same as the admin
 * invoice except the sender's email and phone, which are not shown publicly.
 */
export async function publicInvoice(code) {
  const { rows } = await query('SELECT * FROM shipments WHERE tracking_number = $1', [normalizeTracking(code)])
  const s = fromRow(rows[0])
  if (!s) return null
  const keys = ['tracking_number', 'created_at', 'status', 'shipment_type', 'service_level', 'quantity', 'weight_kg', 'origin', 'destination', 'origin_city', 'origin_country', 'destination_city', 'destination_country', 'pickup_date', 'estimated_delivery', 'currency', 'shipping_cost', 'insurance_cost', 'customs_cost', 'other_cost', 'tax_rate', 'payment_status', 'payment_method', 'invoice_note']
  const out = Object.fromEntries(keys.map((k) => [k, s[k]]))
  out.sender = { name: s.sender.name ?? '', address: s.sender.address ?? '', email: '', phone: '' }
  out.receiver = { name: s.receiver.name ?? '', address: s.receiver.address ?? '', email: s.receiver.email ?? '', phone: s.receiver.phone ?? '' }
  return out
}
