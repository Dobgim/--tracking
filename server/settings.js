// Settings stored in the database and edited from Admin -> Settings.
import { query } from './db.js'

const KEYS = { googleMapsKey: 'google_maps_key' }

export async function getSettings() {
  const { rows } = await query('SELECT key, value FROM settings')
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]))
  return {
    // the database value wins; GOOGLE_MAPS_KEY in the environment is a fallback
    googleMapsKey: map[KEYS.googleMapsKey] ?? process.env.GOOGLE_MAPS_KEY ?? '',
  }
}

export async function saveSettings(input = {}) {
  if (typeof input.googleMapsKey === 'string') {
    const v = input.googleMapsKey.trim().slice(0, 200)
    if (v && !/^[A-Za-z0-9_-]{20,200}$/.test(v)) {
      const err = new Error('That does not look like a Google Maps API key.')
      err.status = 400
      throw err
    }
    await query(
      `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, now())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
      [KEYS.googleMapsKey, v],
    )
  }
  return getSettings()
}
