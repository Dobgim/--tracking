import { useEffect, useState } from 'react'
import { geocode, loadGoogleMaps, mapsKey, onMapsAuthFailure, type LatLng } from './maps'

export type Route =
  | { kind: 'loading' }
  | { kind: 'ready'; google: any; o: LatLng; d: LatLng; km: number }
  | { kind: 'off'; message: string }

/** Loads Google Maps, finds the origin and destination, and measures the straight-line distance. */
export function useRoute(origin: string, destination: string): Route {
  const [route, setRoute] = useState<Route>({ kind: 'loading' })

  useEffect(() => onMapsAuthFailure(() => setRoute({ kind: 'off', message: 'The Google Maps key was rejected. Check it in Admin → Settings and in Google Cloud.' })), [])

  useEffect(() => {
    let live = true
    ;(async () => {
      const key = await mapsKey()
      if (!key) return live && setRoute({ kind: 'off', message: 'The live map will appear here once a Google Maps key is added in Admin → Settings.' })
      let google: any
      try {
        google = await loadGoogleMaps(key)
      } catch (e) {
        return live && setRoute({ kind: 'off', message: (e as Error).message })
      }
      const [o, d] = await Promise.all([geocode(google, origin), geocode(google, destination)])
      if (!live) return
      if (!o || !d) return setRoute({ kind: 'off', message: 'The origin or destination could not be found on the map.' })
      const km = google.maps.geometry.spherical.computeDistanceBetween(new google.maps.LatLng(o), new google.maps.LatLng(d)) / 1000
      setRoute({ kind: 'ready', google, o, d, km })
    })()
    return () => {
      live = false
    }
  }, [origin, destination])

  return route
}
