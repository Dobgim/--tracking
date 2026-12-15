// Sets a new password for an existing admin and signs them out everywhere:
//   npm run admin:password -- you@example.com "new password"
import '../server/env.js'
import { hashPassword, passwordProblem } from '../server/auth.js'
import { query } from '../server/db.js'

const [email, password] = process.argv.slice(2)
if (!email || !password) {
  console.error('Usage: npm run admin:password -- <email> <new password>')
  process.exit(1)
}
const problem = passwordProblem(password)
if (problem) {
  console.error(problem)
  process.exit(1)
}
const { rows } = await query('UPDATE admins SET password_hash = $2 WHERE email = $1 RETURNING id', [email.trim().toLowerCase(), await hashPassword(password)])
if (!rows[0]) {
  console.error(`No admin with the email ${email}.`)
  process.exit(1)
}
await query('DELETE FROM admin_sessions WHERE admin_id = $1', [rows[0].id])
console.log(`Password updated for ${email}.`)
process.exit(0)
