// Settings stored in the database and edited from Admin -> Settings.
// The Google Maps key is not one of them: it comes from GOOGLE_MAPS_KEY on the server and is
// never shown in the dashboard.
import { query } from './db.js'

const KEYS = { companyAddress: 'company_address', companyVat: 'company_vat' }

/** The Maps key for the browser: GOOGLE_MAPS_KEY, or a key saved by an earlier version. */
export async function getMapsKey() {
  if (process.env.GOOGLE_MAPS_KEY) return process.env.GOOGLE_MAPS_KEY.trim()
  const { rows } = await query("SELECT value FROM settings WHERE key = 'google_maps_key'")
  return rows[0]?.value || ''
}

export async function getSettings() {
  const { rows } = await query('SELECT key, value FROM settings')
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]))
  return {
    // printed on invoices
    companyAddress: map[KEYS.companyAddress] ?? '',
    companyVat: map[KEYS.companyVat] ?? '',
  }
}

async function put(key, value) {
  await query(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, value],
  )
}

export async function saveSettings(input = {}) {
  if (typeof input.companyAddress === 'string') await put(KEYS.companyAddress, input.companyAddress.trim().slice(0, 400))
  if (typeof input.companyVat === 'string') await put(KEYS.companyVat, input.companyVat.trim().slice(0, 60))
  return getSettings()
}
