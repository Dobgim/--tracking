import { useEffect, useRef, useState } from 'react'
import { geocodePlace, geocode, loadGoogleMaps, mapsKey, onMapsAuthFailure, type LatLng } from '../lib/maps'
import type { Status } from '../lib/types'

export interface MapShipment {
  origin: string
  destination: string
  current_location: string
  status: Status
  progress: number
}

const RED = '#dc2626'
const BLUE = '#1f4fd8'
const NAVY = '#0b1d3a'

/** Where the package is: the geocoded current location, or a point along the route by progress. */
function packagePosition(google: any, s: MapShipment, o: LatLng, d: LatLng, here: LatLng | null): LatLng {
  if (s.status === 'Delivered') return d
  if (here) return here
  const f = Math.max(0, Math.min(100, s.progress)) / 100
  const p = google.maps.geometry.spherical.interpolate(new google.maps.LatLng(o), new google.maps.LatLng(d), f)
  return { lat: p.lat(), lng: p.lng() }
}

function pin(google: any, color: string, glyph: string) {
  const { PinElement } = google.maps.marker
  return new PinElement({ background: color, borderColor: '#ffffff', glyphColor: '#ffffff', glyphText: glyph, scale: 1.15 })
}

function packageMarker(status: string) {
  const el = document.createElement('div')
  // The marker is anchored at its bottom centre; shift it down so the circle's centre sits on the point.
  el.style.cssText = 'display:flex;flex-direction:column;align-items:center;transform:translateY(19px)'
  el.innerHTML = `
    <div style="background:${NAVY};color:#fff;font:600 12px Inter,system-ui,sans-serif;padding:4px 10px;border-radius:999px;white-space:nowrap;box-shadow:0 6px 16px -6px rgba(0,0,0,.5);margin-bottom:6px">${status.replace(/[<>&"]/g, '')}</div>
    <div style="position:relative;width:38px;height:38px">
      <span style="position:absolute;inset:0;border-radius:50%;background:rgba(242,183,5,.35);animation:ep-ping 1.8s ease-out infinite"></span>
      <span style="position:absolute;inset:4px;border-radius:50%;background:#f2b705;border:3px solid #fff;display:grid;place-items:center;box-shadow:0 4px 12px rgba(0,0,0,.35)">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${NAVY}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8"/></svg>
      </span>
    </div>`
  return el
}

type View = { kind: 'loading' } | { kind: 'ready' } | { kind: 'off'; message: string }

/**
 * Live map: red marker at the origin, blue marker at the destination and the package at its
 * current location. Redraws whenever the shipment's status, location or progress changes.
 */
export default function ShipmentMap({ shipment, className = '' }: { shipment: MapShipment; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<any>(null)
  const layers = useRef<any[]>([])
  const [view, setView] = useState<View>({ kind: 'loading' })

  const { origin, destination, current_location, status, progress } = shipment

  useEffect(() => onMapsAuthFailure(() => setView({ kind: 'off', message: 'The Google Maps key was rejected. Check it in Admin → Settings and in Google Cloud.' })), [])

  useEffect(() => {
    let live = true
    ;(async () => {
      const key = await mapsKey()
      if (!key) return live && setView({ kind: 'off', message: 'The live map will appear here once a Google Maps key is added in Admin → Settings.' })
      let google: any
      try {
        google = await loadGoogleMaps(key)
      } catch (e) {
        return live && setView({ kind: 'off', message: (e as Error).message })
      }
      const [o, d, here] = await Promise.all([geocode(google, origin), geocode(google, destination), geocodePlace(google, current_location)])
      if (!live || !box.current) return
      if (!o || !d) return setView({ kind: 'off', message: 'The origin or destination could not be found on the map.' })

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
      layers.current = []

      const m = map.current
      const now = packagePosition(google, { origin, destination, current_location, status, progress }, o, d, here)
      const { AdvancedMarkerElement } = google.maps.marker

      layers.current.push(
        new google.maps.Polyline({
          map: m, path: [o, d], geodesic: true, strokeOpacity: 0,
          icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.6, strokeColor: NAVY, scale: 3 }, offset: '0', repeat: '14px' }],
        }),
        new google.maps.Polyline({ map: m, path: [o, now], geodesic: true, strokeColor: BLUE, strokeOpacity: 0.9, strokeWeight: 4 }),
        new AdvancedMarkerElement({ map: m, position: o, title: `Origin: ${origin}`, content: pin(google, RED, 'A') }),
        new AdvancedMarkerElement({ map: m, position: d, title: `Destination: ${destination}`, content: pin(google, BLUE, 'B') }),
        new AdvancedMarkerElement({ map: m, position: now, title: `${status}${current_location ? ` · ${current_location}` : ''}`, content: packageMarker(status), zIndex: 10 }),
      )

      const bounds = new google.maps.LatLngBounds()
      ;[o, d, now].forEach((p) => bounds.extend(p))
      m.fitBounds(bounds, 70)
      setView({ kind: 'ready' })
    })()
    return () => {
      live = false
    }
  }, [origin, destination, current_location, status, progress])

  return (
    <div className={`overflow-hidden rounded-2xl bg-white ring-1 ring-line ${className}`}>
      <div className="relative h-[380px] bg-paper md:h-[440px]">
        <div ref={box} className="absolute inset-0" />
        {view.kind !== 'ready' && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-[14px] text-muted">
            {view.kind === 'loading' ? (
              <span className="inline-flex items-center gap-3"><span className="size-5 animate-spin rounded-full border-2 border-blue/20 border-t-blue" /> Loading live map…</span>
            ) : (
              view.message
            )}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-5 py-3 text-[13px]">
        <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: RED }} /> Origin: <strong className="text-ink">{origin || '—'}</strong></span>
        <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: BLUE }} /> Destination: <strong className="text-ink">{destination || '—'}</strong></span>
        <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full bg-accent ring-2 ring-navy/20" /> Package: <strong className="text-ink">{status}{current_location ? ` · ${current_location}` : ''}</strong></span>
      </div>
    </div>
  )
}
