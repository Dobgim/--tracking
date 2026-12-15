// How a package moves along its route. Mirrors server/movement.js — keep the two in step.

import { useEffect, useRef, useState } from 'react'
import type { Status } from './types'

export const TRANSPORT_MODES = ['Road', 'Rail', 'Sea', 'Air'] as const
export type TransportMode = (typeof TRANSPORT_MODES)[number]

export const MODE_INFO: Record<TransportMode, { label: string; vehicle: string; speed: number; detour: number; note: string }> = {
  Road: { label: 'Road', vehicle: 'Truck', speed: 60, detour: 1.3, note: '60 km/h' },
  Rail: { label: 'Rail', vehicle: 'Freight train', speed: 80, detour: 1.25, note: '80 km/h' },
  Sea: { label: 'Sea', vehicle: 'Cargo ship', speed: 30, detour: 1.2, note: '30 km/h (about 16 knots)' },
  Air: { label: 'Air', vehicle: 'Cargo plane', speed: 800, detour: 1.05, note: '800 km/h' },
}

/** While a shipment has one of these statuses it travels on its own. */
export const MOVING_STATUSES: readonly Status[] = ['In Transit', 'Out for Delivery']

export const modeForType = (type = ''): TransportMode => (/air/i.test(type) ? 'Air' : /ocean|sea/i.test(type) ? 'Sea' : /rail/i.test(type) ? 'Rail' : 'Road')
export const asMode = (m: string | undefined | null): TransportMode => ((TRANSPORT_MODES as readonly string[]).includes(m ?? '') ? (m as TransportMode) : 'Road')

export interface Movement {
  status: Status
  progress: number
  transport_mode: string
  route_km: number | null
  move_from: number
  moving_since: string | null
  server_time?: string
}

export const isMoving = (m: Pick<Movement, 'status' | 'moving_since'>) => MOVING_STATUSES.includes(m.status) && !!m.moving_since

/** Exact progress (0–100) at time `now`; `km` is the straight-line route length. */
export function liveProgress(m: Movement, km: number | null, now: number): number {
  if (m.status === 'Delivered') return 100
  const base = Number.isFinite(m.move_from) ? m.move_from : m.progress
  if (!isMoving(m) || !km) return base
  const mode = MODE_INFO[asMode(m.transport_mode)]
  const hours = Math.max(0, now - new Date(m.moving_since!).getTime()) / 3_600_000
  return Math.min(100, base + ((mode.speed * hours) / (km * mode.detour)) * 100)
}

/** Travel distance (km) along the route, and hours left at the mode's speed. */
export function routeFacts(m: Movement, km: number | null, pct: number) {
  if (!km) return null
  const mode = MODE_INFO[asMode(m.transport_mode)]
  const total = km * mode.detour
  const left = total * (1 - pct / 100)
  return { total, done: total - left, left, hoursLeft: left / mode.speed }
}

export function fmtDuration(h: number) {
  if (h < 1 / 60) return 'less than a minute'
  const mins = Math.round(h * 60)
  const d = Math.floor(mins / 1440)
  const hh = Math.floor((mins % 1440) / 60)
  const mm = mins % 60
  return [d && `${d} d`, hh && `${hh} h`, !d && mm && `${mm} min`].filter(Boolean).join(' ')
}

export const fmtKm = (km: number) => `${Math.round(km).toLocaleString('en-GB')} km`

/**
 * The package's live progress, recalculated every second while it moves. Larger changes
 * (a status change, a new route length) glide over two seconds instead of jumping.
 */
export function useLiveProgress(m: Movement, km: number | null) {
  // Correct for a wrong clock on this device, using the server's time.
  const skew = useRef(0)
  useEffect(() => {
    if (m.server_time) skew.current = new Date(m.server_time).getTime() - Date.now()
  }, [m.server_time])

  const target = () => liveProgress(m, km, Date.now() + skew.current)
  const [shown, setShown] = useState(target)
  const shownRef = useRef(shown)
  shownRef.current = shown

  const { status, progress, transport_mode, move_from, moving_since } = m
  useEffect(() => {
    let raf = 0
    let timer = 0
    const goal = target()
    const from = shownRef.current
    const glide = Math.abs(goal - from) > 0.5
    const start = performance.now()
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 2000)
      const ease = 1 - Math.pow(1 - k, 3)
      const live = target()
      setShown(from + (live - from) * ease)
      if (k < 1) raf = requestAnimationFrame(step)
      else if (isMoving(m)) timer = window.setInterval(() => setShown(target()), 1000)
    }
    if (glide) raf = requestAnimationFrame(step)
    else {
      setShown(goal)
      if (isMoving(m)) timer = window.setInterval(() => setShown(target()), 1000)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.clearInterval(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, progress, transport_mode, move_from, moving_since, km])

  return shown
}

/** "51.37%" while moving (so the change is visible), whole numbers otherwise. */
export const fmtPct = (pct: number, moving: boolean) => `${moving && pct < 100 ? pct.toFixed(2) : Math.round(pct)}%`
