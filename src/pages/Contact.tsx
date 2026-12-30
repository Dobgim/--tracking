import { useState, type FormEvent } from 'react'
import { Icon } from '../components/Icons'
import PageHeader from '../components/PageHeader'
import { CtaBand, Split } from '../components/Sections'
import { brand, img } from '../data/site'
import { useTitle } from '../lib/useTitle'

const field =
  'w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-blue focus:ring-4 focus:ring-blue/10'

/** Sends visitor messages through /api/contact directly to contact@europostal.org. */
export default function Contact() {
  useTitle('Contact')
  const [f, setF] = useState({ name: '', email: '', tracking: '', subject: '', message: '', website: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not send your message. Please try again.')
      setSent(true)
      setF({ name: '', email: '', tracking: '', subject: '', message: '', website: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <PageHeader image={img.scooter} eyebrow="Contact" title="We are here to help.">
        Questions about a delivery? Email us and include your tracking number so we can find your shipment quickly.
      </PageHeader>

      <section className="bg-paper px-5 py-20 md:px-8">
        <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[1fr_1.5fr]">
          <div className="h-fit rounded-3xl bg-navy p-8 text-white/75">
            <div className="grid size-12 place-items-center rounded-xl bg-white/10 text-accent"><Icon name="mail" size={24} /></div>
            <h2 className="mt-5 text-[24px] font-extrabold !text-white">Email support</h2>
            <p className="mt-2 text-[15px] leading-7">Email is the fastest way to reach us. We reply to every message.</p>
            <a href={`mailto:${brand.email}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-semibold text-blue hover:bg-white/90">
              {brand.email}
            </a>
            <ul className="mt-8 space-y-3 border-t border-white/10 pt-6 text-[14px]">
              {['Include your tracking number', 'Describe the issue in a few words', 'Attach photos if something is damaged'].map((t) => (
                <li key={t} className="flex items-center gap-2.5"><Icon name="check" size={16} className="text-accent" /> {t}</li>
              ))}
            </ul>
          </div>

          <form onSubmit={submit} className="rounded-3xl bg-white p-8 ring-1 ring-line">
            <h2 className="text-[24px] font-extrabold">Send us a message</h2>
            {sent ? (
              <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-6 text-green-900">
                <div className="flex items-center gap-2 text-[17px] font-bold">
                  <Icon name="check" size={20} className="text-green-600" /> Message sent!
                </div>
                <p className="mt-2 text-[14px] leading-6 text-green-800">
                  Thank you for contacting EuroPostal. Your message has been sent to {brand.email} and our team will reply to you soon.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-green-800 ring-1 ring-green-300 hover:bg-green-100"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <>
                {error && (
                  <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-800">
                    {error}{' '}
                    <a href={`mailto:${brand.email}`} className="font-semibold underline">Email {brand.email}</a>.
                  </div>
                )}
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-[13px] font-semibold text-ink">Your name</span>
                    <input required className={field} value={f.name} onChange={set('name')} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[13px] font-semibold text-ink">Your email</span>
                    <input required type="email" className={field} value={f.email} onChange={set('email')} placeholder="you@example.com" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[13px] font-semibold text-ink">Tracking number (optional)</span>
                    <input className={field} value={f.tracking} onChange={set('tracking')} placeholder="EP-2026-…" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[13px] font-semibold text-ink">Subject</span>
                    <input className={field} value={f.subject} onChange={set('subject')} />
                  </label>
                  <label className="hidden" aria-hidden="true">
                    <span>Website</span>
                    <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-[13px] font-semibold text-ink">Message</span>
                    <textarea required rows={6} className={field} value={f.message} onChange={set('message')} />
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue px-7 py-3.5 font-semibold text-white transition-colors hover:bg-blue-dark disabled:opacity-60"
                >
                  {sending ? 'Sending…' : <>Send message <Icon name="arrow" size={18} /></>}
                </button>
                <p className="mt-3 text-[13px] text-muted">Your message is sent straight to {brand.email} so our team can reply directly to your email.</p>
              </>
            )}
          </form>
        </div>
      </section>

      <section className="bg-white px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <Split
            image={img.handshake}
            alt="Support team at work"
            eyebrow="Support"
            title="Real people reading every message."
            text="Our support team handles questions about tracking, delivery dates, address changes and damaged parcels. Including your tracking number helps us find your shipment straight away."
            points={['Tracking and delivery questions', 'Address changes and delivery problems', 'Questions about our services']}
            cta={{ label: 'Read the FAQ', to: '/faq' }}
          />
        </div>
      </section>

      <CtaBand image={img.trucks} title="Looking for your parcel?" text="Most questions are answered on the tracking page and its live map." />
    </>
  )
}
