import { useEffect, useRef } from 'react'
import type { LatLng } from '../lib/maps'
import { MODE_INFO, type TransportMode } from '../lib/movement'
import type { Route } from '../lib/useRoute'
import type { Status } from '../lib/types'

const RED = '#dc2626'
const BLUE = '#1f4fd8'
const NAVY = '#0b1d3a'

const ICONS: Record<TransportMode | 'Parcel', string> = {
  Parcel: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8"/>',
  Road: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  Rail: '<path d="M8 3.1V7a4 4 0 0 0 8 0V3.1"/><path d="m9 15-1-1"/><path d="m15 15 1-1"/><path d="M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"/><path d="m8 19-2 3"/><path d="m16 19 2 3"/>',
  Sea: '<path d="M12 10.19V14"/><path d="M12 2v3"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-8.19-3.64a2 2 0 0 0-1.62 0L3 14a11.6 11.6 0 0 0 2.81 7.76"/><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  Air: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
}

function pin(google: any, color: string, glyph: string) {
  const { PinElement } = google.maps.marker
  return new PinElement({ background: color, borderColor: '#ffffff', glyphColor: '#ffffff', glyphText: glyph, scale: 1.15 })
}

function packageMarker() {
  const el = document.createElement('div')
  // The marker is anchored at its bottom centre; shift it down so the circle's centre sits on the point.
  el.style.cssText = 'display:flex;flex-direction:column;align-items:center;transform:translateY(19px)'
  el.innerHTML = `
    <div data-label style="background:${NAVY};color:#fff;font:600 12px Inter,system-ui,sans-serif;padding:4px 10px;border-radius:999px;white-space:nowrap;box-shadow:0 6px 16px -6px rgba(0,0,0,.5);margin-bottom:6px"></div>
    <div style="position:relative;width:38px;height:38px">
      <span style="position:absolute;inset:0;border-radius:50%;background:rgba(242,183,5,.35);animation:ep-ping 1.8s ease-out infinite"></span>
      <span style="position:absolute;inset:4px;border-radius:50%;background:#f2b705;border:3px solid #fff;display:grid;place-items:center;box-shadow:0 4px 12px rgba(0,0,0,.35)">
        <svg data-icon width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${NAVY}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></svg>
      </span>
    </div>`
  return el
}

export interface ShipmentMapProps {
  route: Route
  origin: string
  destination: string
  status: Status
  /** Live journey progress, 0–100 (may have decimals). */
  pct: number
  mode: TransportMode
  moving: boolean
  /** Text after the status in the legend, e.g. the current location. */
  where?: string
  className?: string
}

/**
 * CSS transform that turns the vehicle icon towards the destination. `heading` is the compass
 * bearing (0 = north, 90 = east). The truck, ship and train icons face east; the plane faces
 * north-east. Ground and sea vehicles are mirrored when heading west so they never drive upside
 * down, and tilted at most 35° so they stay level on the map; the plane turns freely.
 */
function facing(mode: TransportMode | 'Parcel', heading: number) {
  if (mode === 'Parcel' || mode === 'Rail') return 'none'
  if (mode === 'Air') return `rotate(${heading - 45}deg)`
  const west = heading < 0
  const tilt = Math.max(-35, Math.min(35, west ? heading + 90 : heading - 90))
  return west ? `rotate(${tilt}deg) scaleX(-1)` : `rotate(${tilt}deg)`
}

const along = (google: any, o: LatLng, d: LatLng, f: number): LatLng => {
  const p = google.maps.geometry.spherical.interpolate(new google.maps.LatLng(o), new google.maps.LatLng(d), Math.max(0, Math.min(1, f)))
  return { lat: p.lat(), lng: p.lng() }
}

/**
 * Live map: red marker at the origin, blue at the destination and the package on the line
 * between them. The route is drawn once; the package glides as its progress changes.
 */
export default function ShipmentMap({ route, origin, destination, status, pct, mode, moving, where, className = '' }: ShipmentMapProps) {
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<any>(null)
  const layers = useRef<any[]>([])
  const pkg = useRef<{ marker: any; el: HTMLElement; trail: any } | null>(null)

  // Draw the map, the route and the markers when the route is known.
  useEffect(() => {
    if (route.kind !== 'ready' || !box.current) return
    const { google, o, d } = route
    if (!map.current) {
      map.current = new google.maps.Map(box.current, {
        mapId: 'DEMO_MAP_ID',
        center: o,
        zoom: 4,
        disableDefaultUI: true,
        zoomControl: true,
        fullscreenControl: true,
        gestureHandling: 'cooperative',
      })
    }
    layers.current.forEach((l) => (l.setMap ? l.setMap(null) : (l.map = null)))
    const m = map.current
    const { AdvancedMarkerElement } = google.maps.marker
    const el = packageMarker()
    const trail = new google.maps.Polyline({ map: m, path: [o, o], geodesic: true, strokeColor: BLUE, strokeOpacity: 0.9, strokeWeight: 4 })
    const marker = new AdvancedMarkerElement({ map: m, position: o, content: el, zIndex: 10 })
    layers.current = [
      new google.maps.Polyline({
        map: m, path: [o, d], geodesic: true, strokeOpacity: 0,
        icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.6, strokeColor: NAVY, scale: 3 }, offset: '0', repeat: '14px' }],
      }),
      trail,
      new AdvancedMarkerElement({ map: m, position: o, title: `Origin: ${origin}`, content: pin(google, RED, 'A'), zIndex: 1 }),
      new AdvancedMarkerElement({ map: m, position: d, title: `Destination: ${destination}`, content: pin(google, BLUE, 'B'), zIndex: 1 }),
      marker,
    ]
    pkg.current = { marker, el, trail }
    const bounds = new google.maps.LatLngBounds()
    bounds.extend(o)
    bounds.extend(d)
    m.fitBounds(bounds, 70)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route])

  // Move the package along the route.
  useEffect(() => {
    if (route.kind !== 'ready' || !pkg.current) return
    const { google, o, d } = route
    const here = status === 'Delivered' ? d : along(google, o, d, pct / 100)
    const { marker, el, trail } = pkg.current
    marker.position = here
    marker.title = `${status} · ${pct.toFixed(2)}%`
    trail.setPath([o, here])
    const label = el.querySelector('[data-label]') as HTMLElement
    label.textContent = moving && pct < 100 ? `${status} · ${MODE_INFO[mode].speed} km/h` : status
    const kind = moving || status === 'Delivered' ? mode : 'Parcel'
    const icon = el.querySelector('[data-icon]') as SVGElement
    icon.innerHTML = ICONS[kind]
    // Face the destination (or keep the last direction of travel once it has arrived).
    const ll = (p: LatLng) => new google.maps.LatLng(p)
    const heading = pct >= 99.9 || status === 'Delivered' ? google.maps.geometry.spherical.computeHeading(ll(o), ll(d)) : google.maps.geometry.spherical.computeHeading(ll(here), ll(d))
    icon.style.transform = facing(kind, heading)
    icon.style.transition = 'transform .6s ease'
  }, [route, pct, status, mode, moving])

  return (
    <div className={`overflow-hidden rounded-2xl bg-white ring-1 ring-line ${className}`}>
      <div className="relative h-[380px] bg-paper md:h-[440px]">
        <div ref={box} className="absolute inset-0" />
        {route.kind !== 'ready' && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-[14px] text-muted">
            {route.kind === 'loading' ? (
              <span className="inline-flex items-center gap-3"><span className="size-5 animate-spin rounded-full border-2 border-blue/20 border-t-blue" /> Loading live map…</span>
            ) : (
              route.message
            )}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-5 py-3 text-[13px]">
        <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: RED }} /> Origin: <strong className="text-ink">{origin || '—'}</strong></span>
        <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: BLUE }} /> Destination: <strong className="text-ink">{destination || '—'}</strong></span>
        <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full bg-accent ring-2 ring-navy/20" /> Package: <strong className="text-ink">{status}{where ? ` · ${where}` : ''}</strong></span>
      </div>
    </div>
  )
}
