import { useEffect, useState, type FormEvent } from 'react'
import { brand } from '../../data/site'
import { errorMessage, store, type AdminUser, type SiteSettings } from '../../lib/store'
import ChangePassword from '../ChangePassword'
import { Button, Card, ErrorBox, Field, Input, Spinner, Textarea, useUI } from '../ui'

export default function Settings({ user }: { user: AdminUser }) {
  const { toast } = useUI()
  const [s, setS] = useState<SiteSettings | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'' | 'company'>('')

  useEffect(() => {
    store.getSettings().then(setS, (e) => setError(errorMessage(e)))
  }, [])

  const save = (part: 'company', input: Partial<SiteSettings>, done: string) => async (e: FormEvent) => {
    e.preventDefault()
    setBusy(part)
    setError('')
    try {
      setS(await store.saveSettings(input))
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

      <ChangePassword email={user.email} />
    </div>
  )
}
