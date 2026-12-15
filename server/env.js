// Loads .env.local / .env for local runs. Vercel injects environment variables itself.
import { existsSync } from 'node:fs'

for (const file of ['.env.local', '.env']) {
  if (existsSync(file)) {
    try {
      process.loadEnvFile(file)
    } catch (err) {
      console.warn(`Could not read ${file}: ${err.message}`)
    }
  }
}
