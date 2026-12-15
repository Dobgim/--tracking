// Local API server. `npm run dev` starts it next to Vite, which forwards /api here.
import './env.js'
import app from './app.js'
import { ensureFirstAdmin } from './auth.js'

const port = Number(process.env.API_PORT || 4320)
app.listen(port, async () => {
  console.log(`[api] EuroPostal API on http://localhost:${port}`)
  await ensureFirstAdmin().catch((err) => console.error('[api]', err.message))
})
