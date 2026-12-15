import { useEffect, useState, type FormEvent } from 'react'
import { resetMapsKey } from '../../lib/maps'
import { errorMessage, store } from '../../lib/store'
import { Button, Card, ErrorBox, Field, Input, Spinner, useUI } from '../ui'

export default function Settings() {
  const { toast } = useUI()
  const [key, setKey] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    store.getSettings().then((s) => setKey(s.googleMapsKey), (e) => setError(errorMessage(e)))
  }, [])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const s = await store.saveSettings({ googleMapsKey: key ?? '' })
      setKey(s.googleMapsKey)
      resetMapsKey()
      toast(s.googleMapsKey ? 'Google Maps key saved' : 'Google Maps key removed')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Settings</h1>
        <p className="text-[13px] text-muted">Saved in the database and used by the whole site.</p>
      </div>
      <Card title="Google Maps (live tracking map)">
        {key === null && !error ? (
          <Spinner />
        ) : (
          <form onSubmit={save} className="max-w-[640px] space-y-4">
            {error && <ErrorBox>{error}</ErrorBox>}
            <Field label="Google Maps API key" hint="Shows the live map on the tracking page and on each shipment: origin in red, destination in blue, package at its current location.">
              <Input value={key ?? ''} onChange={(e) => setKey(e.target.value)} placeholder="AIza…" autoComplete="off" spellCheck={false} />
            </Field>
            <div className="rounded-lg bg-alert px-4 py-3 text-[13px] leading-6 text-ink">
              In Google Cloud Console, enable <strong>Maps JavaScript API</strong> and <strong>Geocoding API</strong> for this key, and under
              <em> Key restrictions → Websites</em> allow <code>europostal.org/*</code>, <code>*.europostal.org/*</code> and <code>localhost:5320/*</code>.
              Map keys are visible in visitors' browsers, so this restriction is what stops others using it.
            </div>
            <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
          </form>
        )}
      </Card>
    </div>
  )
}
