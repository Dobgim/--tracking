import { asMode, fmtKm, isMoving, routeFacts, useLiveProgress, type Movement } from './movement'
import { useRoute } from './useRoute'

/**
 * Everything the tracking views need about where a package is: the map route, the live progress
 * (ticking every second while it travels) and distance/time left at the transport mode's speed.
 */
export function useJourney(s: Movement & { origin: string; destination: string; destination_city?: string; current_location: string }) {
  const route = useRoute(s.origin, s.destination)
  const km = s.route_km ?? (route.kind === 'ready' ? route.km : null)
  const pct = useLiveProgress(s, km)
  const moving = isMoving(s) && pct < 100
  const mode = asMode(s.transport_mode)
  const facts = routeFacts(s, km, pct)
  const to = s.destination_city || s.destination.split(',')[0]
  const where =
    s.status === 'Delivered'
      ? s.destination
      : moving && facts
        ? `On the way · ${fmtKm(facts.left)} to ${to}`
        : isMoving(s) && pct >= 100
          ? `Arrived in ${to}`
          : s.current_location
  return { route, km, pct, moving, mode, facts, where }
}
