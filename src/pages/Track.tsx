import { useEffect, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icons'
import ShipmentMap from '../components/ShipmentMap'
import TrackForm from '../components/TrackForm'
import { brand, img } from '../data/site'
import { errorMessage, store } from '../lib/store'
import { MODE_INFO, fmtDuration, fmtKm, fmtPct } from '../lib/movement'
import { useJourney } from '../lib/useJourney'
import { STATUS_STYLE, fmtMoney, invoiceTotals, place, type InvoiceShipment, type PublicShipment } from '../lib/types'

const fmtDate = (d: string) => (d ? new Date(d.length === 10 ? `${d}T00:00:00` : d).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '')
const fmtDateTime = (d: string) => new Date(d).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })

type State = { kind: 'idle' } | { kind: 'loading' } | { kind: 'found'; s: PublicShipment } | { kind: 'missing' } | { kind: 'error'; message: string }

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line py-3 last:border-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="shrink-0 text-[13.5px] text-muted">{label}</dt>
      <dd className="text-[15px] font-semibold break-words text-ink sm:text-right">{children || '—'}</dd>
    </div>
  )
}

function Panel({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-6 ring-1 ring-line">
      <h2 className="mb-2 flex items-center gap-2.5 text-[17px] font-bold">
        <span className="grid size-9 place-items-center rounded-lg bg-alert text-blue"><Icon name={icon} size={18} /></span>
        {title}
      </h2>
      <dl>{children}</dl>
    </section>
  )
}

const PAY_STYLE: Record<string, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Unpaid: 'bg-amber-50 text-amber-800 ring-amber-200',
  'Partially paid': 'bg-blue-50 text-blue-700 ring-blue-200',
  Refunded: 'bg-slate-100 text-slate-700 ring-slate-300',
}

/** The shipment's invoice: a summary and a PDF download with a scan-to-track QR code. */
function Invoice({ code, updatedAt }: { code: string; updatedAt: string }) {
  const [data, setData] = useState<{ invoice: InvoiceShipment; company: { companyAddress: string; companyVat: string } } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    store.invoice(code).then((d) => live && setData(d), () => {})
    return () => {
      live = false
    }
  }, [code, updatedAt])

  if (!data) return null
  const inv = data.invoice
  const t = invoiceTotals(inv)
  const no = `INV-${inv.tracking_number.replace(/^EP-/, '')}`
  const charges: [string, number | null][] = [
    ['Shipping charge', inv.shipping_cost],
    ['Insurance', inv.insurance_cost],
    ['Customs & duties', inv.customs_cost],
    ['Other fees', inv.other_cost],
  ]

  const download = async () => {
    setBusy(true)
    setError('')
    try {
      const { downloadInvoice } = await import('../admin/invoice')
      await downloadInvoice(inv, data.company)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5 md:px-8">
        <h2 className="flex items-center gap-2.5 text-[17px] font-bold">
          <span className="grid size-9 place-items-center rounded-lg bg-alert text-blue"><Icon name="doc" size={18} /></span>
          Invoice <span className="font-semibold text-muted">{no}</span>
        </h2>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-[13px] font-bold ring-1 ring-inset ${PAY_STYLE[inv.payment_status] ?? PAY_STYLE.Unpaid}`}>{inv.payment_status}</span>
          <button onClick={download} disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-blue px-5 py-2.5 text-[14px] font-bold text-white transition hover:bg-navy disabled:opacity-60">
            <Icon name="doc" size={16} /> {busy ? 'Preparing…' : 'Download invoice (PDF)'}
          </button>
        </div>
      </div>
      <div className="grid gap-6 px-6 py-5 md:grid-cols-[1fr_300px] md:px-8">
        <dl>
          {charges.filter(([k, v]) => k === 'Shipping charge' || (v ?? 0) > 0).map(([k, v]) => (
            <Row key={k} label={k}>{fmtMoney(v ?? 0, inv.currency)}</Row>
          ))}
          {inv.payment_method && <Row label="Payment method">{inv.payment_method}</Row>}
        </dl>
        <div className="self-start rounded-xl bg-paper p-5">
          <div className="flex justify-between text-[14px]"><span className="text-muted">Subtotal</span><span className="font-semibold text-ink">{fmtMoney(t.subtotal, inv.currency)}</span></div>
          <div className="mt-2 flex justify-between text-[14px]"><span className="text-muted">VAT ({inv.tax_rate ?? 0}%)</span><span className="font-semibold text-ink">{fmtMoney(t.tax, inv.currency)}</span></div>
          <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3"><span className="font-bold text-ink">Total</span><span className="font-display text-[22px] font-extrabold text-navy">{fmtMoney(t.total, inv.currency)}</span></div>
        </div>
        {error && <p className="text-[14px] text-red-600 md:col-span-2">{error}</p>}
        <p className="text-[13px] text-muted md:col-span-2">The PDF includes a QR code that opens this tracking page. Questions about the invoice? Email <a href={`mailto:${brand.email}`} className="font-semibold text-blue hover:underline">{brand.email}</a>.</p>
      </div>
    </section>
  )
}

function Result({ s }: { s: PublicShipment }) {
  const origin = place(s.origin_city, s.origin_country)
  const destination = place(s.destination_city, s.destination_country)
  const lastUpdate = s.events[0]?.date ?? s.updated_at
  const j = useJourney({ ...s, origin, destination })
  const info = MODE_INFO[j.mode]

  return (
    <div className="mt-8 w-full animate-reveal space-y-5">
      {/* Summary */}
      <div className="overflow-hidden rounded-3xl bg-navy text-white">
        <div className="flex flex-wrap items-start justify-between gap-4 px-6 pt-6 md:px-8 md:pt-8">
          <div>
            <div className="text-[12px] font-bold tracking-[0.14em] text-white/60 uppercase">Tracking number</div>
            <div className="mt-1 font-display text-[26px] font-extrabold tracking-tight md:text-[30px]">{s.tracking_number}</div>
          </div>
          <span className={`rounded-full px-4 py-1.5 text-[14px] font-bold ring-1 ring-inset ${STATUS_STYLE[s.status] ?? 'bg-white text-navy'}`}>{s.status}</span>
        </div>

        <div className="px-6 pt-7 pb-6 md:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="text-[12px] text-white/60">From</div>
              <div className="text-[16px] font-bold">{origin || '—'}</div>
            </div>
            <div className="text-right">
              <div className="text-[12px] text-white/60">To</div>
              <div className="text-[16px] font-bold">{destination || '—'}</div>
            </div>
          </div>
          <div className="relative mt-3 h-2.5 rounded-full bg-white/15">
            <div className="h-full rounded-full bg-gradient-to-r from-accent to-[#ffd24d] transition-[width] duration-1000 ease-linear" style={{ width: `${j.pct}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-[13px] text-white/60">
            <span>
              {info.label} · {info.vehicle} · {j.moving ? <strong className="text-white">{info.note}</strong> : s.status === 'Delivered' ? 'delivered' : 'not moving right now'}
              {j.facts && j.moving && <> · {fmtKm(j.facts.left)} to go · arrives in about {fmtDuration(j.facts.hoursLeft)}</>}
            </span>
            <span><strong className="tabular-nums text-white">{fmtPct(j.pct, j.moving)}</strong> of the journey</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px bg-white/10 md:grid-cols-4">
          {[
            ['Current location', j.where || '—'],
            ['Shipment date', fmtDate(s.pickup_date) || '—'],
            [s.delivered_date ? 'Delivered on' : 'Estimated delivery', fmtDate(s.delivered_date || s.estimated_delivery) || '—'],
            ['Last update', fmtDateTime(lastUpdate)],
          ].map(([k, v]) => (
            <div key={k} className="bg-navy px-6 py-4 md:px-8">
              <div className="text-[12px] text-white/60">{k}</div>
              <div className="mt-0.5 text-[15px] font-semibold">{v}</div>
            </div>
          ))}
        </div>
      </div>

      <ShipmentMap route={j.route} origin={origin} destination={destination} status={s.status} pct={j.pct} mode={j.mode} moving={j.moving} where={j.where} />

      {s.public_note && (
        <p className="rounded-2xl border-l-4 border-blue bg-alert px-5 py-4 text-[15px] text-ink">{s.public_note}</p>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel icon="route" title="Shipment information">
          <Row label="Tracking number">{s.tracking_number}</Row>
          <Row label="Shipment status">{s.status}</Row>
          <Row label="Shipment date">{fmtDate(s.pickup_date)}</Row>
          <Row label="Estimated delivery date">{fmtDate(s.estimated_delivery)}</Row>
          <Row label="Origin">{origin}</Row>
          <Row label="Destination">{destination}</Row>
          <Row label="Current location">{j.where}</Row>
          <Row label="Last tracking update">{fmtDateTime(lastUpdate)}</Row>
        </Panel>

        <Panel icon="parcel" title="Package details">
          <Row label="Shipment type">{s.shipment_type}</Row>
          <Row label="Package weight">{s.weight_kg != null ? `${s.weight_kg} kg` : ''}</Row>
          <Row label="Number of parcels">{s.quantity}</Row>
          <Row label="Shipping method">{s.service_level}</Row>
          <Row label="Transport">{info.label} ({info.vehicle}, {info.note})</Row>
        </Panel>

        <Panel icon="user" title="Sender and recipient">
          <Row label="Sender's name">{s.sender_name}</Row>
          <Row label="Sender's address">{s.sender_address}</Row>
          <Row label="Recipient's name">{s.receiver_name}</Row>
          <Row label="Delivery address">{s.receiver_address}</Row>
          <Row label="Recipient's contact">
            {[s.receiver_phone, s.receiver_email].filter(Boolean).map((c) => <div key={c}>{c}</div>)}
          </Row>
        </Panel>
      </div>

      <Invoice code={s.tracking_number} updatedAt={s.updated_at} />

      <section className="rounded-2xl bg-white p-6 ring-1 ring-line md:p-8">
        <h2 className="mb-6 flex items-center gap-2.5 text-[17px] font-bold">
          <span className="grid size-9 place-items-center rounded-lg bg-alert text-blue"><Icon name="clock" size={18} /></span>
          Tracking history
        </h2>
        {s.events.length === 0 ? (
          <p className="text-[15px] text-muted">No updates yet.</p>
        ) : (
          <ol className="relative">
            {s.events.map((e, i) => (
              <li key={`${e.date}-${i}`} className="relative grid gap-1 pb-7 pl-9 last:pb-0 sm:grid-cols-[190px_1fr] sm:gap-6">
                {i < s.events.length - 1 && <span className="absolute top-4 bottom-0 left-[9px] w-0.5 bg-line" />}
                <span className={`absolute top-1 left-0 grid size-5 place-items-center rounded-full ${i === 0 ? 'bg-blue ring-4 ring-blue/15' : 'bg-line'}`}>
                  {i === 0 && <span className="size-1.5 rounded-full bg-white" />}
                </span>
                <div className="text-[13.5px] text-muted">{fmtDateTime(e.date)}</div>
                <div>
                  <div className={`text-[15px] font-bold ${i === 0 ? 'text-blue' : 'text-ink'}`}>{e.status}</div>
                  {(e.note || e.location) && (
                    <div className="text-[14px]">
                      {e.note}
                      {e.location && <span className="text-muted">{e.note ? ' · ' : ''}{e.location}</span>}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}

export default function Track() {
  const [params] = useSearchParams()
  const code = params.get('code')?.trim() ?? ''
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [lastCode, setLastCode] = useState('')

  // Reset to "loading" as soon as the code changes (during render, not in an effect).
  if (code !== lastCode) {
    setLastCode(code)
    setState(code ? { kind: 'loading' } : { kind: 'idle' })
  }

  useEffect(() => {
    document.title = `Track a Shipment | ${brand.name}`
  }, [])

  useEffect(() => {
    if (!code) return
    let live = true
    store.track(code).then(
      (s) => live && setState(s ? { kind: 'found', s } : { kind: 'missing' }),
      (e) => live && setState({ kind: 'error', message: errorMessage(e) }),
    )
    // Keep the page live: changes made in the admin dashboard show up without a reload.
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      store.track(code).then((s) => live && s && setState({ kind: 'found', s }), () => {})
    }, 30_000)
    return () => {
      live = false
      window.clearInterval(timer)
    }
  }, [code])

  return (
    <>
      <section className="relative overflow-hidden bg-navy">
        <img src={img.containers} alt="" className="ken-burns absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/50" />
        <div className="bg-grid absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-[1200px] px-5 pt-14 pb-28 md:px-8 md:pt-16">
          <span className="eyebrow !text-accent">Tracking</span>
          <h1 className="mt-3 text-[34px] leading-tight font-extrabold !text-white md:text-[46px]">Track your shipment</h1>
          <p className="mt-3 max-w-[560px] text-[16px] text-white/75">Enter the tracking number from your receipt or shipping confirmation.</p>
        </div>
      </section>

      <section className="bg-paper px-5 pb-20 md:px-8">
        <div className="mx-auto -mt-16 max-w-[1200px]">
          <div className="relative max-w-[760px]">
            <TrackForm key={code} initial={code} autoFocus={!code} />
          </div>

          {state.kind === 'idle' && (
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                ['Status and location', 'See where your shipment is right now.'],
                ['Delivery estimate', 'Know when to expect it at the door.'],
                ['Full history', 'Every scan and hand-over, in order.'],
              ].map(([t, d]) => (
                <div key={t} className="rounded-2xl bg-white p-6 ring-1 ring-line">
                  <div className="text-[16px] font-bold text-ink">{t}</div>
                  <div className="mt-1 text-[14px]">{d}</div>
                </div>
              ))}
            </div>
          )}
          {state.kind === 'loading' && (
            <div className="mt-10 flex items-center gap-3 text-[15px] text-muted">
              <span className="size-5 animate-spin rounded-full border-2 border-blue/20 border-t-blue" /> Looking up {code}…
            </div>
          )}
          {state.kind === 'found' && <Result s={state.s} />}
          {(state.kind === 'missing' || state.kind === 'error') && (
            <div className="mt-8 max-w-[760px] rounded-2xl border-l-4 border-blue bg-white px-6 py-5 text-[15px] leading-7 ring-1 ring-line">
              {state.kind === 'missing' ? (
                <><strong className="text-ink">No shipment found for “{code}”.</strong> Check the number and try again, or </>
              ) : (
                <><strong className="text-ink">{state.message}</strong> If this keeps happening, </>
              )}
              email <a href={`mailto:${brand.email}`} className="font-semibold text-blue hover:underline">{brand.email}</a> or use our{' '}
              <Link to="/contact" className="font-semibold text-blue hover:underline">contact form</Link>.
            </div>
          )}
        </div>
      </section>
    </>
  )
}
