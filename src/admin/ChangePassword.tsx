import { useState, type FormEvent } from 'react'
import { errorMessage, store } from '../lib/store'
import { Button, Card, ErrorBox, Field, Input, useUI } from './ui'

/**
 * Changes the signed-in admin's password. The server checks the current password, stores the
 * new one (hashed) in the database and signs out every other browser.
 */
export default function ChangePassword({ email }: { email?: string }) {
  const { toast } = useUI()
  const [pw, setPw] = useState({ current: '', next: '', repeat: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (pw.next.length < 8) return setError('The new password must be at least 8 characters.')
    if (pw.next !== pw.repeat) return setError('The new passwords do not match.')
    if (pw.next === pw.current) return setError('The new password is the same as the current one.')
    setBusy(true)
    try {
      await store.changePassword(pw.current, pw.next)
      setPw({ current: '', next: '', repeat: '' })
      toast('Password changed and saved. Use the new password next time you sign in.')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const type = show ? 'text' : 'password'
  return (
    <Card title="Change admin password">
      <form onSubmit={submit} className="max-w-[640px] space-y-4">
        <p className="text-[13px] text-muted">
          {email ? <>Signed in as <strong className="text-ink">{email}</strong>. </> : null}
          The new password is saved in the database straight away. Other browsers signed in to this account are signed out.
        </p>
        {error && <ErrorBox>{error}</ErrorBox>}
        {/* lets password managers link the password to the account */}
        {email && <input type="email" autoComplete="username" value={email} readOnly hidden />}
        <Field label="Current password">
          <Input type={type} autoComplete="current-password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
        </Field>
        <Field label="New password" hint="At least 8 characters.">
          <Input type={type} autoComplete="new-password" required minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
        </Field>
        <Field label="Repeat new password">
          <Input type={type} autoComplete="new-password" required minLength={8} value={pw.repeat} onChange={(e) => setPw({ ...pw, repeat: e.target.value })} />
        </Field>
        <label className="flex items-center gap-2 text-[13px] text-muted">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="accent-[#1f4fd8]" /> Show passwords
        </label>
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</Button>
      </form>
    </Card>
  )
}
