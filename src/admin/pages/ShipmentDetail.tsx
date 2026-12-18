import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ShipmentMap from '../../components/ShipmentMap'
import { downloadInvoice } from '../invoice'
import { MODE_INFO, asMode, fmtDuration, fmtKm, fmtPct } from '../../lib/movement'
import { useJourney } from '../../lib/useJourney'
import { brand } from '../../data/site'
import { errorMessage, store } from '../../lib/store'
import { STATUSES, fmtMoney, invoiceTotals, place, type EventInput, type Shipment, type ShipmentEvent, type Status } from '../../lib/types'
import { Button, Card, ErrorBox, Field, Input, ProgressBar, Select, Spinner, StatusBadge, Textarea, fmtDate, fmtDateTime, fromLocalInput, toLocalInput, useUI } from '../ui'

function Info({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[120px_1fr] gap-x-3 gap-y-2 text-[14px]">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-muted">{k}</dt>
          <dd className="break-words text-[#222]">{v || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Progress card and live map. The package moves on its own while it is in transit. */
function Journey({ s, onRoute }: { s: Shipment; onRoute: (km: number) => void }) {
  const j = useJourney(s)
  const routeKm = j.route.kind === 'ready' ? j.route.km : null
  // Remember the route length so the server can work out where the package is.
  useEffect(() => {
    if (routeKm && (!s.route_km || Math.abs(s.route_km - routeKm) > 1)) onRoute(routeKm)
  }, [routeKm, s.route_km, onRoute])
  const info = MODE_INFO[j.mode]
  return (
    <>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
          <span><strong className="text-navy">{s.origin}</strong> → <strong className="text-navy">{s.destination}</strong></span>
          <span className="text-muted">Now: <strong className="text-[#222]">{j.where || '—'}</strong> · <strong className="tabular-nums text-navy">{fmtPct(j.pct, j.moving)}</strong></span>
        </div>
        <div className="mt-3"><ProgressBar value={j.pct} /></div>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-muted">
          <span>Transport: <strong className="text-[#222]">{info.label} · {info.vehicle}</strong></span>
          <span>Speed: <strong className="text-[#222]">{j.moving ? info.note : `0 km/h (${s.status === 'Delivered' ? 'delivered' : 'not moving'})`}</strong></span>
          {j.facts && <span>Route: <strong className="text-[#222]">{fmtKm(j.facts.total)}</strong></span>}
          {j.facts && s.status !== 'Delivered' && <span>Remaining: <strong className="text-[#222]">{fmtKm(j.facts.left)}</strong></span>}
          {j.facts && j.moving && <span>Arrives in: <strong className="text-[#222]">{fmtDuration(j.facts.hoursLeft)}</strong></span>}
        </div>
        {!j.moving && s.status !== 'Delivered' && (
          <p className="mt-2 text-[12px] text-muted print:hidden">The package starts moving when its status is set to In Transit or Out for Delivery, and stops (where it is) for any other status.</p>
        )}
      </Card>
      <div className="print:hidden">
        <ShipmentMap route={j.route} origin={s.origin} destination={s.destination} status={s.status} pct={j.pct} mode={j.mode} moving={j.moving} where={j.where} />
      </div>
    </>
  )
}

const blankEvent = (s: Shipment): EventInput => ({ date: new Date().toISOString(), status: s.status, location: s.current_location, note: '' })

export default function ShipmentDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { confirm, toast } = useUI()
  const [s, setS] = useState<Shipment | null | undefined>(undefined)
  const [events, setEvents] = useState<ShipmentEvent[]>([])
  const [error, setError] = useState('')
  const [draft, setDraft] = useState<EventInput | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [invoicing, setInvoicing] = useState(false)
  const [remark, setRemark] = useState('')
  const [savingRemark, setSavingRemark] = useState(false)

  const load = useCallback(async () => {
    try {
      const [ship, evs] = await Promise.all([store.getShipment(id), store.listEvents(id)])
      setS(ship)
      setRemark(ship?.remark ?? '')
      setEvents(evs)
    } catch (e) {
      setError(errorMessage(e))
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const saveRoute = useCallback(
    (km: number) => {
      store.setRoute(id, km).then(setS, () => {})
    },
    [id],
  )

  if (error) return <ErrorBox>{error}</ErrorBox>
  if (s === undefined) return <Spinner />
  if (s === null)
    return (
      <ErrorBox>
        Shipment not found. <Link to="/admin/shipments" className="underline">Back to shipments</Link>
      </ErrorBox>
    )

  const publicUrl = `${window.location.origin}/track?code=${encodeURIComponent(s.tracking_number)}`

  const remove = async () => {
    const ok = await confirm({ title: 'Delete shipment', message: <>Delete <strong>{s.tracking_number}</strong> and its tracking history? This cannot be undone.</>, confirmLabel: 'Delete', danger: true })
    if (!ok) return
    try {
      await store.deleteShipment(s.id)
      toast(`Deleted ${s.tracking_number}`)
      navigate('/admin/shipments')
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  const invoice = async () => {
    setInvoicing(true)
    try {
      const settings = await store.getSettings()
      await downloadInvoice(s, settings)
      toast('Invoice downloaded')
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setInvoicing(false)
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl)
      toast('Tracking link copied')
    } catch {
      toast(publicUrl)
    }
  }

  const saveRemark = async (e: FormEvent) => {
    e.preventDefault()
    setSavingRemark(true)
    try {
      const updated = await store.setRemark(s.id, remark)
      setS(updated)
      setRemark(updated.remark)
      toast('Remark saved')
    } catch (err) {
      toast(errorMessage(err), 'error')
    } finally {
      setSavingRemark(false)
    }
  }

  const saveEvent = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft) return
    setBusy(true)
    try {
      if (editingId) await store.updateEvent(editingId, draft)
      else await store.addEvent(s.id, draft)
      toast(editingId ? 'Update saved' : 'Tracking update added')
      setDraft(null)
      setEditingId(null)
      await load()
    } catch (err) {
      toast(errorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }

  const deleteEvent = async (ev: ShipmentEvent) => {
    const ok = await confirm({ title: 'Delete tracking update', message: <>Remove “{ev.note || ev.status}” from {fmtDateTime(ev.date)}?</>, confirmLabel: 'Delete', danger: true })
    if (!ok) return
    try {
      await store.deleteEvent(ev.id)
      setEvents((all) => all.filter((x) => x.id !== ev.id))
      toast('Update deleted')
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  const eventForm = draft && (
    <form onSubmit={saveEvent} className="mb-5 grid gap-3 rounded border border-blue/30 bg-[#f4f8fc] p-4 sm:grid-cols-2 print:hidden">
      <Field label="Date & time">
        <Input type="datetime-local" required value={toLocalInput(draft.date)} onChange={(e) => e.target.value && setDraft({ ...draft, date: fromLocalInput(e.target.value) })} />
      </Field>
      <Field label="Status">
        <Select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Status })} options={STATUSES} />
      </Field>
      <Field label="Location">
        <Input value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} placeholder="e.g. Lyon, France" />
      </Field>
      <Field label="Note">
        <Input value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} placeholder="e.g. Departed facility" />
      </Field>
      <div className="flex items-center gap-2 sm:col-span-2">
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save update' : 'Add update'}</Button>
        <Button variant="secondary" onClick={() => { setDraft(null); setEditingId(null) }}>Cancel</Button>
        {!editingId && <span className="text-[12px] text-muted">The newest update also sets the shipment's status and location.</span>}
      </div>
    </form>
  )

  return (
    <div className="space-y-5">
      {/* Print-only letterhead */}
      <div className="hidden items-center justify-between border-b-[3px] border-accent pb-3 print:flex">
        <img src={brand.logo} alt={brand.name} className="h-12" />
        <div className="text-right text-[12px]">{brand.name} · {brand.email}<br />Printed {new Date().toLocaleString()}</div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/admin/shipments" className="text-[13px] font-bold text-blue hover:underline print:hidden">← All shipments</Link>
          <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold text-navy">
            {s.tracking_number} <StatusBadge status={s.status} />
          </h1>
          <p className="text-[13px] text-muted">
            {s.shipment_type} · {s.service_level} · created {fmtDateTime(s.created_at)} · updated {fmtDateTime(s.updated_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="secondary" onClick={copyLink}>Copy tracking link</Button>
          <a href={publicUrl} target="_blank" rel="noopener"><Button variant="secondary">View as customer</Button></a>
          <Button onClick={invoice} disabled={invoicing}>{invoicing ? 'Preparing…' : 'Download invoice'}</Button>
          <Button variant="secondary" onClick={() => window.print()}>Print</Button>
          <Link to={`/admin/shipments/${s.id}/edit`}><Button>Edit</Button></Link>
          <Button variant="danger" onClick={remove}>Delete</Button>
        </div>
      </div>

      <Journey s={s} onRoute={saveRoute} />

      <div className="grid gap-5 lg:grid-cols-3 print:grid-cols-3">
        <Card title="Shipment information">
          <Info rows={[
            ['Tracking number', s.tracking_number],
            ['Status', s.status],
            ['Shipment date', fmtDate(s.pickup_date)],
            ['Estimated delivery', fmtDate(s.estimated_delivery)],
            ...(s.delivered_date ? [['Delivered', fmtDate(s.delivered_date)] as [string, ReactNode]] : []),
            ['Origin', place(s.origin_city, s.origin_country) || s.origin],
            ['Destination', place(s.destination_city, s.destination_country) || s.destination],
            ['Last scan location', s.current_location],
            ['Last update', fmtDateTime(events[0]?.date && events[0].date > s.updated_at ? events[0].date : s.updated_at)],
          ]} />
        </Card>
        <Card title="Package details">
          <Info rows={[
            ['Shipment type', s.shipment_type],
            ['Weight', s.weight_kg != null ? `${s.weight_kg} kg` : ''],
            ['Parcels', s.quantity],
            ['Shipping method', s.service_level],
            ['Transport', `${MODE_INFO[asMode(s.transport_mode)].label} (${MODE_INFO[asMode(s.transport_mode)].vehicle}, ${MODE_INFO[asMode(s.transport_mode)].note})`],
          ]} />
        </Card>
        <Card title="Sender and recipient">
          <Info rows={[
            ['Sender', s.sender.name],
            ['Sender address', s.sender.address],
            ['Sender phone', s.sender.phone && <a key="sp" href={`tel:${s.sender.phone}`} className="text-blue hover:underline">{s.sender.phone}</a>],
            ['Sender email', s.sender.email && <a key="se" href={`mailto:${s.sender.email}`} className="text-blue hover:underline">{s.sender.email}</a>],
            ['Recipient', s.receiver.name],
            ['Delivery address', s.receiver.address],
            ['Recipient phone', s.receiver.phone && <a key="p" href={`tel:${s.receiver.phone}`} className="text-blue hover:underline">{s.receiver.phone}</a>],
            ['Recipient email', s.receiver.email && <a key="e" href={`mailto:${s.receiver.email}`} className="text-blue hover:underline">{s.receiver.email}</a>],
          ]} />
        </Card>
      </div>

      <Card title="Charges and payment">
        <div className="grid gap-5 md:grid-cols-[1fr_280px]">
          <Info rows={[
            ['Shipping charge', fmtMoney(s.shipping_cost ?? 0, s.currency)],
            ['Insurance', s.insurance_cost ? fmtMoney(s.insurance_cost, s.currency) : ''],
            ['Customs & duties', s.customs_cost ? fmtMoney(s.customs_cost, s.currency) : ''],
            ['Other fees', s.other_cost ? fmtMoney(s.other_cost, s.currency) : ''],
            ['Payment', `${s.payment_status}${s.payment_method ? ` · ${s.payment_method}` : ''}`],
            ['Invoice note', s.invoice_note],
          ]} />
          <div className="h-fit rounded-lg bg-paper px-4 py-3 text-[14px] ring-1 ring-line">
            <div className="flex justify-between text-muted"><span>Subtotal</span><span>{fmtMoney(invoiceTotals(s).subtotal, s.currency)}</span></div>
            <div className="flex justify-between text-muted"><span>VAT ({s.tax_rate ?? 0}%)</span><span>{fmtMoney(invoiceTotals(s).tax, s.currency)}</span></div>
            <div className="mt-1 flex justify-between border-t border-line pt-1 text-[16px] font-bold text-ink"><span>Total</span><span>{fmtMoney(invoiceTotals(s).total, s.currency)}</span></div>
          </div>
        </div>
      </Card>

      {(s.public_note || s.internal_note) && (
        <div className="grid gap-5 md:grid-cols-2">
          {s.public_note && <Card title="Message for the customer"><p className="text-[14px] whitespace-pre-wrap">{s.public_note}</p></Card>}
          {s.internal_note && <Card title="Internal note" className="print:hidden"><p className="text-[14px] whitespace-pre-wrap">{s.internal_note}</p></Card>}
        </div>
      )}

      <Card title="Remark" className="print:hidden">
        <form onSubmit={saveRemark} className="space-y-3">
          <Textarea
            rows={3}
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="Leave a remark for this tracking…"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] text-muted">Only visible in the admin dashboard.</span>
            <Button type="submit" disabled={savingRemark || remark === s.remark}>
              {savingRemark ? 'Saving…' : 'Save remark'}
            </Button>
          </div>
        </form>
      </Card>

      <Card
        title={`Tracking history (${events.length})`}
        actions={!draft && <Button className="print:hidden" onClick={() => { setEditingId(null); setDraft(blankEvent(s)) }}>+ Add tracking update</Button>}
      >
        {!editingId && eventForm}
        {events.length === 0 ? (
          <p className="text-muted">No tracking updates yet.</p>
        ) : (
          <ol className="relative ml-2 border-l-2 border-line">
            {events.map((ev, i) => (
              <li key={ev.id} className="relative mb-5 pl-6 last:mb-0">
                <span className={`absolute top-1 -left-[9px] size-4 rounded-full border-[3px] border-white ${i === 0 ? 'bg-blue ring-2 ring-blue/30' : 'bg-[#b8c4d4]'}`} />
                {editingId === ev.id ? (
                  eventForm
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={ev.status} />
                        <span className="text-[13px] text-muted">{fmtDateTime(ev.date)}</span>
                      </div>
                      <div className="mt-1 text-[14px] text-[#222]">
                        {ev.note}
                        {ev.location && <span className="text-muted"> — {ev.location}</span>}
                      </div>
                    </div>
                    <div className="flex gap-1 print:hidden">
                      <Button variant="ghost" className="!px-2 !py-1 !text-[13px]" onClick={() => { setEditingId(ev.id); setDraft({ date: ev.date, status: ev.status, location: ev.location, note: ev.note }) }}>Edit</Button>
                      <Button variant="ghost" className="!px-2 !py-1 !text-[13px] !text-red" onClick={() => deleteEvent(ev)}>Delete</Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  )
}
