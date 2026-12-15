import { useEffect, useState, type FormEvent } from 'react'
import { brand } from '../../data/site'
import { resetMapsKey } from '../../lib/maps'
import { errorMessage, store, type SiteSettings } from '../../lib/store'
import { Button, Card, ErrorBox, Field, Input, Spinner, Textarea, useUI } from '../ui'

export default function Settings() {
  const { toast } = useUI()
  const [s, setS] = useState<SiteSettings | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'' | 'maps' | 'company'>('')

  useEffect(() => {
    store.getSettings().then(setS, (e) => setError(errorMessage(e)))
  }, [])

  const save = (part: 'maps' | 'company', input: Partial<SiteSettings>, done: string) => async (e: FormEvent) => {
    e.preventDefault()
    setBusy(part)
    setError('')
    try {
      setS(await store.saveSettings(input))
      if (part === 'maps') resetMapsKey()
      toast(done)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy('')
    }
  }

  if (!s) return error ? <ErrorBox>{error}</ErrorBox> : <Spinner />

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Settings</h1>
        <p className="text-[13px] text-muted">Saved in the database and used by the whole site.</p>
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}

      <Card title="Company details (printed on invoices)">
        <form onSubmit={save('company', { companyAddress: s.companyAddress, companyVat: s.companyVat }, 'Company details saved')} className="max-w-[640px] space-y-4">
          <p className="text-[13px] text-muted">
            Invoices always show {brand.name}, {brand.email} and {brand.domain}. Add your registered address and VAT or company number so they appear too.
          </p>
          <Field label="Company address">
            <Textarea rows={3} value={s.companyAddress} onChange={(e) => setS({ ...s, companyAddress: e.target.value })} placeholder={'Street and number\nPostcode and city\nCountry'} />
          </Field>
          <Field label="VAT / company registration number">
            <Input value={s.companyVat} onChange={(e) => setS({ ...s, companyVat: e.target.value })} placeholder="e.g. VAT DE123456789" />
          </Field>
          <Button type="submit" disabled={busy === 'company'}>{busy === 'company' ? 'Saving…' : 'Save company details'}</Button>
        </form>
      </Card>

      <Card title="Google Maps (live tracking map)">
        <form onSubmit={save('maps', { googleMapsKey: s.googleMapsKey }, s.googleMapsKey ? 'Google Maps key saved' : 'Google Maps key removed')} className="max-w-[640px] space-y-4">
          <Field label="Google Maps API key" hint="Shows the live map on the tracking page and on each shipment: origin in red, destination in blue, package at its current location.">
            <Input value={s.googleMapsKey} onChange={(e) => setS({ ...s, googleMapsKey: e.target.value })} placeholder="AIza…" autoComplete="off" spellCheck={false} />
          </Field>
          <div className="rounded-lg bg-alert px-4 py-3 text-[13px] leading-6 text-ink">
            In Google Cloud Console, enable <strong>Maps JavaScript API</strong> and <strong>Geocoding API</strong> for this key, and under
            <em> Key restrictions → Websites</em> allow <code>europostal.org/*</code>, <code>*.europostal.org/*</code> and <code>localhost:5320/*</code>.
            Map keys are visible in visitors' browsers, so this restriction is what stops others using it.
          </div>
          <Button type="submit" disabled={busy === 'maps'}>{busy === 'maps' ? 'Saving…' : 'Save'}</Button>
        </form>
      </Card>
    </div>
  )
}
