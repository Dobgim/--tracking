import { useState, type FormEvent } from 'react'
import { Icon } from '../components/Icons'
import PageHeader from '../components/PageHeader'
import { CtaBand, Split } from '../components/Sections'
import { brand, img } from '../data/site'
import { useTitle } from '../lib/useTitle'

const field =
  'w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-blue focus:ring-4 focus:ring-blue/10'

/** The form opens the visitor's email app with the message filled in (no server needed). */
export default function Contact() {
  useTitle('Contact')
  const [f, setF] = useState({ name: '', tracking: '', subject: '', message: '' })
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const subject = f.subject || (f.tracking ? `Shipment ${f.tracking.trim().toUpperCase()}` : 'Support request')
    const body = [f.message, '', `Name: ${f.name}`, f.tracking && `Tracking number: ${f.tracking.trim().toUpperCase()}`].filter((l) => l !== '').join('\n')
    window.location.href = `mailto:${brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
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
            <div className="mt-6 flex flex-col gap-3">
              <a href={brand.phoneHref} className="inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-3 font-semibold text-blue hover:bg-white/90">
                <Icon name="phone" size={18} /> {brand.phone}
              </a>
              <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-3 font-semibold text-blue hover:bg-white/90">
                <Icon name="mail" size={18} /> {brand.email}
              </a>
            </div>
            <ul className="mt-8 space-y-3 border-t border-white/10 pt-6 text-[14px]">
              {['Include your tracking number', 'Describe the issue in a few words', 'Attach photos if something is damaged'].map((t) => (
                <li key={t} className="flex items-center gap-2.5"><Icon name="check" size={16} className="text-accent" /> {t}</li>
              ))}
            </ul>
          </div>

          <form onSubmit={submit} className="rounded-3xl bg-white p-8 ring-1 ring-line">
            <h2 className="text-[24px] font-extrabold">Send us a message</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-ink">Your name</span>
                <input required className={field} value={f.name} onChange={set('name')} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-ink">Tracking number (optional)</span>
                <input className={field} value={f.tracking} onChange={set('tracking')} placeholder="EP-2026-…" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-[13px] font-semibold text-ink">Subject</span>
                <input className={field} value={f.subject} onChange={set('subject')} />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-[13px] font-semibold text-ink">Message</span>
                <textarea required rows={6} className={field} value={f.message} onChange={set('message')} />
              </label>
            </div>
            <button type="submit" className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue px-7 py-3.5 font-semibold text-white transition-colors hover:bg-blue-dark">
              Send message <Icon name="arrow" size={18} />
            </button>
            <p className="mt-3 text-[13px] text-muted">This opens your email app with the message ready to send to {brand.email}.</p>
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
