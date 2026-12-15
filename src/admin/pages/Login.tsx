import { useState, type FormEvent } from 'react'
import { Logo } from '../../components/Icons'
import { errorMessage, store, type AdminUser } from '../../lib/store'
import { Button, ErrorBox, Field, Input } from '../ui'

export default function Login({ onSignedIn }: { onSignedIn: (u: AdminUser) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSignedIn(await store.signIn(email.trim(), password))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-4">
      <form onSubmit={submit} className="w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-white shadow-[0_20px_50px_-24px_rgba(11,29,58,0.35)]">
        <div className="relative overflow-hidden bg-navy px-6 py-7">
          <div className="bg-grid absolute inset-0" />
          <div className="relative">
            <Logo light size={34} />
            <h1 className="mt-4 text-xl font-bold !text-white">Admin sign in</h1>
          </div>
        </div>
        <div className="space-y-4 p-6">
          {error && <ErrorBox>{error}</ErrorBox>}
          <Field label="Email">
            <Input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Password">
            <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Button type="submit" disabled={busy} className="w-full py-2.5">
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
        </div>
      </form>
    </div>
  )
}
