import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from './Icons'

/** Tracking-number search. Sends the visitor to /track?code=… */
export default function TrackForm({ initial = '', autoFocus = false }: { initial?: string; autoFocus?: boolean }) {
  const [code, setCode] = useState(initial)
  const navigate = useNavigate()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const value = code.trim()
    if (value) navigate(`/track?code=${encodeURIComponent(value)}`)
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-2 rounded-2xl bg-white p-2 shadow-[0_20px_50px_-20px_rgba(11,29,58,0.45)] ring-1 ring-line sm:flex-row">
      <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-4">
        <Icon name="parcel" size={22} className="shrink-0 text-blue" />
        <span className="sr-only">Tracking number</span>
        <input
          type="text"
          name="tracking_code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter your tracking number, e.g. EP-2026-AB12CD3"
          autoComplete="off"
          autoFocus={autoFocus}
          required
          className="min-w-0 flex-1 border-0 bg-transparent py-3.5 text-[16px] text-ink outline-0 placeholder:text-muted/80"
        />
      </label>
      <button
        type="submit"
        className="shine inline-flex items-center justify-center gap-2 rounded-xl bg-blue px-7 py-3.5 text-[15px] font-semibold text-white transition-[background,transform] hover:bg-blue-dark active:scale-[0.98]"
      >
        Track <Icon name="arrow" size={18} className="nudge" />
      </button>
    </form>
  )
}
