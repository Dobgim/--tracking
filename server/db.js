// Database for the EuroPostal API.
//
// Production: set DATABASE_URL to a PostgreSQL connection string (for example Neon,
// added to the Vercel project from its Storage tab).
// Local development without DATABASE_URL: an embedded PostgreSQL (PGlite) keeps the
// data on disk in ./.data/pglite, so the site works with no setup.

import pg from 'pg'

const STATUSES = `('Pending', 'Processing', 'Picked Up', 'In Transit', 'Customs Clearance', 'Out for Delivery',
  'Delivered', 'On Hold', 'Delayed', 'Returned', 'Cancelled')`

const SCHEMA = `
CREATE TABLE IF NOT EXISTS admins (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at TIMESTAMPTZ
);

-- One row per signed-in browser. Only a SHA-256 hash of the cookie token is stored.
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash  TEXT PRIMARY KEY,
  admin_id    TEXT NOT NULL REFERENCES admins (id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL,
  ip          TEXT NOT NULL DEFAULT '',
  user_agent  TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS admin_sessions_admin_idx ON admin_sessions (admin_id);

CREATE TABLE IF NOT EXISTS login_attempts (
  key          TEXT PRIMARY KEY,
  failures     INTEGER NOT NULL DEFAULT 0,
  window_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  locked_until TIMESTAMPTZ
);

-- Site settings edited from the admin dashboard (e.g. the Google Maps key).
CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shipment_types (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shipments (
  id                  TEXT PRIMARY KEY,
  tracking_number     TEXT NOT NULL UNIQUE,
  status              TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ${STATUSES}),
  shipment_type       TEXT NOT NULL DEFAULT '',
  service_level       TEXT NOT NULL DEFAULT 'Standard',
  quantity            INTEGER NOT NULL DEFAULT 1,
  weight_kg           DOUBLE PRECISION,
  origin_country      TEXT NOT NULL DEFAULT '',
  origin_city         TEXT NOT NULL DEFAULT '',
  destination_country TEXT NOT NULL DEFAULT '',
  destination_city    TEXT NOT NULL DEFAULT '',
  origin              TEXT NOT NULL DEFAULT '',
  destination         TEXT NOT NULL DEFAULT '',
  current_location    TEXT NOT NULL DEFAULT '',
  progress            INTEGER NOT NULL DEFAULT 0,
  sender              JSONB NOT NULL DEFAULT '{}'::jsonb,
  receiver            JSONB NOT NULL DEFAULT '{}'::jsonb,
  pickup_date         TEXT NOT NULL DEFAULT '',
  estimated_delivery  TEXT NOT NULL DEFAULT '',
  delivered_date      TEXT NOT NULL DEFAULT '',
  public_note         TEXT NOT NULL DEFAULT '',
  internal_note       TEXT NOT NULL DEFAULT '',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shipments_updated_idx ON shipments (updated_at DESC);

-- Charges and payment for the invoice (added later, so existing databases get them too).
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'EUR';
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS shipping_cost DOUBLE PRECISION;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS insurance_cost DOUBLE PRECISION;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS customs_cost DOUBLE PRECISION;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS other_cost DOUBLE PRECISION;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS tax_rate DOUBLE PRECISION;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'Unpaid';
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT '';
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS invoice_note TEXT NOT NULL DEFAULT '';
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS transport_mode TEXT NOT NULL DEFAULT 'Road';
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS route_km DOUBLE PRECISION;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS moving_since TIMESTAMPTZ;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS move_from DOUBLE PRECISION;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS remark TEXT NOT NULL DEFAULT '';
UPDATE shipments SET move_from = progress WHERE move_from IS NULL;

CREATE TABLE IF NOT EXISTS shipment_events (
  id          TEXT PRIMARY KEY,
  shipment_id TEXT NOT NULL REFERENCES shipments (id) ON DELETE CASCADE,
  date        TIMESTAMPTZ NOT NULL DEFAULT now(),
  status      TEXT NOT NULL CHECK (status IN ${STATUSES}),
  location    TEXT NOT NULL DEFAULT '',
  note        TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS shipment_events_idx ON shipment_events (shipment_id, date DESC);
`

const DEFAULT_TYPES = ['Parcel', 'Document', 'Air Freight', 'Ocean Freight', 'Road Freight', 'Pallet']

let clientPromise = null

const isPostgresUrl = (v) => typeof v === 'string' && /^postgres(ql)?:\/\//i.test(v.trim())

/** Vercel's Neon integration may call it DATABASE_URL, POSTGRES_URL or add a prefix. */
export function findDatabaseUrl(env = process.env) {
  for (const key of ['DATABASE_URL', 'POSTGRES_URL', 'NEON_DATABASE_URL']) if (isPostgresUrl(env[key])) return env[key].trim()
  for (const [key, value] of Object.entries(env)) if (/(DATABASE_URL|POSTGRES_URL)$/.test(key) && isPostgresUrl(value)) return value.trim()
  return null
}

function cleanUrl(url) {
  try {
    const u = new URL(url)
    u.searchParams.delete('sslmode')
    u.searchParams.delete('channel_binding')
    return u.toString()
  } catch {
    return url
  }
}

async function seed(db) {
  const { rows } = await db.query('SELECT count(*)::int AS n FROM shipment_types')
  if (rows[0].n === 0) {
    for (const name of DEFAULT_TYPES) {
      await db.query('INSERT INTO shipment_types (id, name) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING', [crypto.randomUUID(), name])
    }
  }
}

async function connect() {
  const url = findDatabaseUrl()
  let db
  if (url) {
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url) || /sslmode=disable/i.test(url)
    const pool = new pg.Pool({ connectionString: cleanUrl(url), ssl: local ? false : { rejectUnauthorized: false }, max: 3, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 8_000 })
    await pool.query(SCHEMA)
    db = pool
  } else {
    if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
      throw new Error('DATABASE_URL is not set. In Vercel open Storage, connect a Postgres (Neon) database to this project, then redeploy.')
    }
    const { PGlite } = await import('@electric-sql/pglite')
    const { mkdirSync } = await import('node:fs')
    const dir = process.env.PGLITE_DIR || './.data/pglite'
    mkdirSync(dir, { recursive: true })
    const lite = new PGlite(dir)
    await lite.exec(SCHEMA)
    console.log(`[db] DATABASE_URL not set: using the local database in ${dir}`)
    // PGlite runs one query at a time; a simple queue keeps transactions-free code safe.
    let chain = Promise.resolve()
    db = {
      query: (text, params) => {
        const run = chain.then(() => lite.query(text, params))
        chain = run.catch(() => {})
        return run
      },
    }
  }
  await seed(db)
  return db
}

export function getDb() {
  if (!clientPromise) {
    clientPromise = connect().catch((err) => {
      clientPromise = null
      throw err
    })
  }
  return clientPromise
}

export async function query(text, params = []) {
  const db = await getDb()
  return db.query(text, params)
}
