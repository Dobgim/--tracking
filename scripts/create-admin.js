// Adds an admin account to the database:  npm run admin:create -- you@example.com "a strong password"
// Uses DATABASE_URL from .env / .env.local, or the local database when it is not set.
import '../server/env.js'
import { createAdmin } from '../server/auth.js'

const [email, password] = process.argv.slice(2)
if (!email || !password) {
  console.error('Usage: npm run admin:create -- <email> <password>')
  process.exit(1)
}
try {
  const a = await createAdmin(email, password)
  console.log(`Admin ${a.email} created. Sign in at /admin.`)
  process.exit(0)
} catch (err) {
  console.error(err.message)
  process.exit(1)
}
