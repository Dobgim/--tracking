// Loads the Google Maps JavaScript API once, with the key from GOOGLE_MAPS_KEY on the server.

declare global {
  interface Window {
    google?: any
    __epMapsReady?: () => void
    gm_authFailure?: () => void
  }
}

let keyPromise: Promise<string> | null = null
let loadPromise: Promise<any> | null = null
let authFailed = false
const authListeners = new Set<() => void>()

/** The Maps key from the server ('' when none is set). */
export function mapsKey(): Promise<string> {
  keyPromise ??= fetch('/api/config')
    .then((r): Promise<{ googleMapsKey?: string }> => (r.ok ? r.json() : Promise.resolve({})))
    .then((d) => String(d.googleMapsKey || ''))
    .catch(() => '')
  return keyPromise
}

/** Lets the admin Settings page use a new key without a reload of the server value. */
export function resetMapsKey() {
  keyPromise = null
}

/** Google calls this when the key is rejected (wrong key, API not enabled, domain not allowed). */
export function onMapsAuthFailure(fn: () => void) {
  if (authFailed) fn()
  authListeners.add(fn)
  return () => {
    authListeners.delete(fn)
  }
}

export function loadGoogleMaps(key: string): Promise<any> {
  if (window.google?.maps?.Map) return Promise.resolve(window.google)
  if (loadPromise) return loadPromise
  window.gm_authFailure = () => {
    authFailed = true
    authListeners.forEach((f) => f())
  }
  loadPromise = new Promise((resolve, reject) => {
    window.__epMapsReady = () => resolve(window.google)
    const s = document.createElement('script')
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&libraries=marker,geometry&loading=async&callback=__epMapsReady`
    s.async = true
    s.onerror = () => {
      loadPromise = null
      reject(new Error('Google Maps could not be loaded.'))
    }
    document.head.appendChild(s)
  })
  return loadPromise
}

export interface LatLng {
  lat: number
  lng: number
}

const CACHE_KEY = 'ep-geocode-v1'
function cache(): Record<string, LatLng | null> {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
  } catch {
    return {}
  }
}

/** Turns an address like "Berlin, Germany" into coordinates (results are cached in the browser). */
export async function geocode(google: any, address: string): Promise<LatLng | null> {
  const a = address.trim()
  if (!a) return null
  const c = cache()
  if (a in c) return c[a]
  let result: LatLng | null = null
  try {
    const { results } = await new google.maps.Geocoder().geocode({ address: a })
    const loc = results?.[0]?.geometry?.location
    if (loc) result = { lat: loc.lat(), lng: loc.lng() }
  } catch {
    return null // do not cache failures caused by quota or network problems
  }
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...c, [a]: result }))
  } catch {
    /* storage full or blocked */
  }
  return result
}

const FACILITY_WORDS = /\b(hub|sorting|centre|center|facility|warehouse|depot|terminal|station|office|branch|distribution|customs|port|yard|dock)\b/gi

/**
 * Like geocode(), for free-text locations typed by the admin ("Lyon sorting centre, France").
 * Falls back to the place name without words like "hub" or "sorting centre".
 */
export async function geocodePlace(google: any, text: string): Promise<LatLng | null> {
  const direct = await geocode(google, text)
  if (direct) return direct
  const simpler = text.replace(FACILITY_WORDS, ' ').replace(/\s+,/g, ',').replace(/\s{2,}/g, ' ').trim().replace(/^,|,$/g, '').trim()
  return simpler && simpler !== text.trim() ? geocode(google, simpler) : null
}
