import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { errorMessage, store, type AdminAccount, type AdminUser } from '../../lib/store'
import { Button, Card, ErrorBox, Field, Input, Spinner, fmtDateTime, useUI } from '../ui'

/** Change your own password and manage who can sign in to the dashboard. */
export default function Account({ user }: { user: AdminUser }) {
  const { toast, confirm } = useUI()
  const [admins, setAdmins] = useState<AdminAccount[] | null>(null)
  const [error, setError] = useState('')

  const [pw, setPw] = useState({ current: '', next: '', repeat: '' })
  const [pwError, setPwError] = useState('')
  const [pwBusy, setPwBusy] = useState(false)

  const [add, setAdd] = useState({ email: '', password: '' })
  const [addError, setAddError] = useState('')
  const [addBusy, setAddBusy] = useState(false)

  const load = useCallback(() => store.listAdmins().then(setAdmins, (e) => setError(errorMessage(e))), [])
  useEffect(() => {
    load()
  }, [load])

  const changePassword = async (e: FormEvent) => {
    e.preventDefault()
    setPwError('')
    if (pw.next !== pw.repeat) return setPwError('The new passwords do not match.')
    setPwBusy(true)
    try {
      await store.changePassword(pw.current, pw.next)
      setPw({ current: '', next: '', repeat: '' })
      toast('Password changed. Other browsers have been signed out.')
    } catch (err) {
      setPwError(errorMessage(err))
    } finally {
      setPwBusy(false)
    }
  }

  const addAdmin = async (e: FormEvent) => {
    e.preventDefault()
    setAddError('')
    setAddBusy(true)
    try {
      await store.addAdmin(add.email.trim(), add.password)
      toast(`${add.email.trim()} can now sign in`)
      setAdd({ email: '', password: '' })
      await load()
    } catch (err) {
      setAddError(errorMessage(err))
    } finally {
      setAddBusy(false)
    }
  }

  const remove = async (a: AdminAccount) => {
    const ok = await confirm({ title: 'Remove admin', message: <>Remove <strong>{a.email}</strong>? They will be signed out and can no longer sign in.</>, confirmLabel: 'Remove', danger: true })
    if (!ok) return
    try {
      await store.removeAdmin(a.id)
      toast(`Removed ${a.email}`)
      await load()
    } catch (err) {
      toast(errorMessage(err), 'error')
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Admins & Password</h1>
        <p className="text-[13px] text-muted">Signed in as {user.email}. Accounts and logins are stored in the database.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Change your password">
          <form onSubmit={changePassword} className="space-y-4">
            {pwError && <ErrorBox>{pwError}</ErrorBox>}
            <Field label="Current password">
              <Input type="password" autoComplete="current-password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
            </Field>
            <Field label="New password" hint="At least 8 characters.">
              <Input type="password" autoComplete="new-password" required minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            </Field>
            <Field label="Repeat new password">
              <Input type="password" autoComplete="new-password" required minLength={8} value={pw.repeat} onChange={(e) => setPw({ ...pw, repeat: e.target.value })} />
            </Field>
            <Button type="submit" disabled={pwBusy}>{pwBusy ? 'Saving…' : 'Change password'}</Button>
          </form>
        </Card>

        <Card title="Add an admin">
          <form onSubmit={addAdmin} className="space-y-4">
            {addError && <ErrorBox>{addError}</ErrorBox>}
            <Field label="Email">
              <Input type="email" autoComplete="off" required value={add.email} onChange={(e) => setAdd({ ...add, email: e.target.value })} />
            </Field>
            <Field label="Password" hint="Give this to them privately. They can change it after signing in.">
              <Input type="password" autoComplete="new-password" required minLength={8} value={add.password} onChange={(e) => setAdd({ ...add, password: e.target.value })} />
            </Field>
            <Button type="submit" disabled={addBusy}>{addBusy ? 'Adding…' : 'Add admin'}</Button>
          </form>
        </Card>
      </div>

      <Card title="Admin accounts">
        {error ? (
          <ErrorBox>{error}</ErrorBox>
        ) : !admins ? (
          <Spinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="text-[12px] text-muted">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Email</th>
                  <th className="py-2 pr-4 font-semibold">Added</th>
                  <th className="py-2 pr-4 font-semibold">Last sign-in</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {admins.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 pr-4 font-semibold text-ink">{a.email}{a.id === user.id && <span className="ml-2 text-[12px] font-normal text-muted">(you)</span>}</td>
                    <td className="py-3 pr-4 text-muted">{fmtDateTime(a.created_at)}</td>
                    <td className="py-3 pr-4 text-muted">{a.last_login_at ? fmtDateTime(a.last_login_at) : 'Never'}</td>
                    <td className="py-3 text-right">
                      {a.id !== user.id && <Button variant="ghost" className="!px-2 !py-1 !text-[13px] !text-red" onClick={() => remove(a)}>Remove</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
