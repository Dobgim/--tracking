// How a package moves along its route. Mirrors src/lib/movement.ts — keep the two in step.

export const TRANSPORT_MODES = ['Road', 'Rail', 'Sea', 'Air']
/** Cruising speed in km/h and how much longer the real route is than a straight line. */
export const MODE_SPEED = { Road: 60, Rail: 80, Sea: 30, Air: 800 }
export const MODE_DETOUR = { Road: 1.3, Rail: 1.25, Sea: 1.2, Air: 1.05 }
/** While a shipment has one of these statuses it travels on its own. */
export const MOVING = ['In Transit', 'Out for Delivery']

export const modeForType = (type = '') => (/air/i.test(type) ? 'Air' : /ocean|sea/i.test(type) ? 'Sea' : /rail/i.test(type) ? 'Rail' : 'Road')

/** Exact journey progress (0–100) at time `now`. */
export function liveProgress(s, now = Date.now()) {
  const base = Number(s.move_from ?? s.progress ?? 0)
  if (s.status === 'Delivered') return 100
  if (!MOVING.includes(s.status) || !s.moving_since || !s.route_km) return base
  const mode = TRANSPORT_MODES.includes(s.transport_mode) ? s.transport_mode : 'Road'
  const hours = Math.max(0, now - new Date(s.moving_since).getTime()) / 3_600_000
  const km = Number(s.route_km) * MODE_DETOUR[mode]
  return Math.min(100, base + ((MODE_SPEED[mode] * hours) / km) * 100)
}

/**
 * Movement fields after a change. `manual` is a progress % the admin set by hand (or null).
 * A package keeps moving from where it is when its status changes; it never jumps.
 */
export function nextMovement(old, { status, manual = null, routeChanged = false }) {
  const now = Date.now()
  let base = manual != null ? manual : old ? liveProgress(old, now) : 0
  if (status === 'Delivered') base = 100
  base = Math.min(100, Math.max(0, base))
  const keep = old && MOVING.includes(old.status) && MOVING.includes(status) && old.moving_since && manual == null && !routeChanged
  if (keep) return { move_from: Number(old.move_from ?? 0), moving_since: old.moving_since, progress: Math.round(Number(old.move_from ?? 0)) }
  return { move_from: base, moving_since: MOVING.includes(status) ? new Date(now).toISOString() : null, progress: Math.round(base) }
}
