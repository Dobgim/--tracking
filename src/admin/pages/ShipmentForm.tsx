import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { errorMessage, store } from '../../lib/store'
import {
  CURRENCIES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  SERVICE_LEVELS,
  fmtMoney,
  invoiceTotals,
  STATUSES,
  emptyShipment,
  newTrackingNumber,
  type Party,
  type ShipmentInput,
  type Status,
} from '../../lib/types'
import { MODE_INFO, TRANSPORT_MODES, asMode, modeForType } from '../../lib/movement'
import { Button, Card, ErrorBox, Field, Input, Select, Spinner, Textarea, inputCls, useUI } from '../ui'

type NumKey = 'weight_kg' | 'shipping_cost' | 'insurance_cost' | 'customs_cost' | 'other_cost' | 'tax_rate'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card title={<span className="flex items-center gap-2"><span className="h-4 w-1 rounded-full bg-accent" />{title}</span>}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
    </Card>
  )
}

export default function ShipmentForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const { toast } = useUI()

  const [form, setForm] = useState<ShipmentInput | null>(editing ? null : emptyShipment())
  const [types, setTypes] = useState<string[]>([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    store.listTypes().then(
      (t) => {
        const names = t.map((x) => x.name)
        setTypes(names)
        if (!editing) setForm((f) => (f && !names.includes(f.shipment_type) ? { ...f, shipment_type: names[0] ?? '' } : f))
      },
      (e) => setError(errorMessage(e)),
    )
    if (id)
      store.getShipment(id).then(
        (s) => (s ? setForm(s) : setError('Shipment not found.')),
        (e) => setError(errorMessage(e)),
      )
  }, [id, editing])

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  if (error && !form) return <ErrorBox>{error}</ErrorBox>
  if (!form) return <Spinner />

  const set = <K extends keyof ShipmentInput>(k: K, v: ShipmentInput[K]) => {
    setForm({ ...form, [k]: v })
    setDirty(true)
  }
  const setParty = (who: 'sender' | 'receiver', k: keyof Party, v: string) => set(who, { ...form[who], [k]: v })
  const setNum = (k: NumKey, v: string) => set(k, v === '' ? null : Math.max(0, k === 'tax_rate' ? Math.min(100, Number(v)) : Number(v)))
  // The progress is not reset when the status changes: the package carries on from where it is.
  const setStatus = (s: Status) => {
    const today = new Date().toISOString().slice(0, 10)
    setForm({ ...form, status: s, progress: s === 'Delivered' ? 100 : form.progress, delivered_date: s === 'Delivered' && !form.delivered_date ? today : form.delivered_date })
    setDirty(true)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const saved = id ? await store.updateShipment(id, form) : await store.createShipment(form)
      setDirty(false)
      toast(id ? 'Shipment saved' : `Shipment ${saved.tracking_number} created`)
      navigate(`/admin/shipments/${saved.id}`)
    } catch (err) {
      setError(errorMessage(err))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSaving(false)
    }
  }

  const typeOptions = types.includes(form.shipment_type) || !form.shipment_type ? types : [form.shipment_type, ...types]
  const methodOptions = (SERVICE_LEVELS as readonly string[]).includes(form.service_level) ? SERVICE_LEVELS : [form.service_level, ...SERVICE_LEVELS]
  const num = (k: NumKey) => (form[k] ?? '') as number | ''
  const totals = invoiceTotals(form)

  return (
    <form onSubmit={submit} className="space-y-5 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to={id ? `/admin/shipments/${id}` : '/admin/shipments'} className="text-[13px] font-bold text-blue hover:underline">← Back</Link>
          <h1 className="text-2xl font-extrabold text-navy">{editing ? `Edit ${form.tracking_number}` : 'New Shipment'}</h1>
        </div>
      </div>

      {error && <ErrorBox>{error}</ErrorBox>}

      <Section title="1. Shipment information">
        <Field label="Tracking number" hint={editing ? undefined : 'Leave blank to generate one automatically.'} className="lg:col-span-2">
          <div className="flex gap-2">
            <Input value={form.tracking_number} onChange={(e) => set('tracking_number', e.target.value.toUpperCase())} placeholder="EP-2026-XXXXXXX" pattern="[A-Za-z0-9\- ]{4,40}" />
            <Button variant="secondary" onClick={() => set('tracking_number', newTrackingNumber())}>Generate</Button>
          </div>
        </Field>
        <Field label="Shipment status" hint="Changing it adds an entry to the tracking history." className="lg:col-span-2">
          <Select value={form.status} onChange={(e) => setStatus(e.target.value as Status)} options={STATUSES} />
        </Field>
        <Field label="Shipment date *" className="lg:col-span-2">
          <Input type="date" required value={form.pickup_date} onChange={(e) => set('pickup_date', e.target.value)} />
        </Field>
        <Field label="Estimated delivery date" className="lg:col-span-2">
          <Input type="date" min={form.pickup_date || undefined} value={form.estimated_delivery} onChange={(e) => set('estimated_delivery', e.target.value)} />
        </Field>
        <Field label="Origin country *">
          <Input required value={form.origin_country} onChange={(e) => set('origin_country', e.target.value)} placeholder="e.g. Germany" maxLength={90} />
        </Field>
        <Field label="Origin city *">
          <Input required value={form.origin_city} onChange={(e) => set('origin_city', e.target.value)} placeholder="e.g. Berlin" maxLength={90} />
        </Field>
        <Field label="Destination country *">
          <Input required value={form.destination_country} onChange={(e) => set('destination_country', e.target.value)} placeholder="e.g. Spain" maxLength={90} />
        </Field>
        <Field label="Destination city *">
          <Input required value={form.destination_city} onChange={(e) => set('destination_city', e.target.value)} placeholder="e.g. Madrid" maxLength={90} />
        </Field>
        <Field label={`Journey progress: ${form.progress}%`} className="sm:col-span-2 lg:col-span-4">
          <input type="range" min={0} max={100} step={1} value={Math.round(form.progress)} onChange={(e) => { setForm({ ...form, progress: Number(e.target.value), progress_manual: true }); setDirty(true) }} className="mt-2 w-full accent-[#1f4fd8]" />
        </Field>
        <p className="text-[12px] text-muted sm:col-span-2 lg:col-span-4">The package moves on its own along the route while its status is In Transit or Out for Delivery, at the speed of its transport mode, and stops where it is for any other status. Only move the slider to place it somewhere by hand. Tracking updates you add on the shipment page set the status and last scan location; the last tracking update is recorded automatically.</p>
      </Section>

      <Section title="2. Package details">
        <Field label="Shipment type">
          <Select
            value={form.shipment_type}
            onChange={(e) => {
              const t = e.target.value
              setForm({ ...form, shipment_type: t, transport_mode: /air|ocean|sea|rail/i.test(t) ? modeForType(t) : form.transport_mode })
              setDirty(true)
            }}
            options={typeOptions}
            required
          />
        </Field>
        <Field label="Transport mode (speed)">
          <select value={asMode(form.transport_mode)} onChange={(e) => set('transport_mode', e.target.value)} className={inputCls}>
            {TRANSPORT_MODES.map((m) => (
              <option key={m} value={m}>{MODE_INFO[m].label} · {MODE_INFO[m].vehicle} · {MODE_INFO[m].note}</option>
            ))}
          </select>
        </Field>
        <Field label="Package weight (kg)">
          <Input type="number" min={0} step="any" value={num('weight_kg')} onChange={(e) => setNum('weight_kg', e.target.value)} />
        </Field>
        <Field label="Number of parcels">
          <Input type="number" min={1} step={1} value={form.quantity} onChange={(e) => set('quantity', Math.max(1, Math.floor(Number(e.target.value))))} />
        </Field>
        <Field label="Shipping method">
          <Select value={form.service_level} onChange={(e) => set('service_level', e.target.value)} options={methodOptions} />
        </Field>
      </Section>

      <Card title={<span className="flex items-center gap-2"><span className="h-4 w-1 rounded-full bg-accent" />3. Sender and recipient information</span>}>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <h3 className="text-[14px] font-bold text-navy">Senders Information</h3>
            <Field label="Sender's name *">
              <Input required value={form.sender.name} onChange={(e) => setParty('sender', 'name', e.target.value)} />
            </Field>
            <Field label="Sender's address">
              <Textarea rows={2} value={form.sender.address} onChange={(e) => setParty('sender', 'address', e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Sender's phone">
                <Input type="tel" value={form.sender.phone} onChange={(e) => setParty('sender', 'phone', e.target.value)} />
              </Field>
              <Field label="Sender's email">
                <Input type="email" value={form.sender.email} onChange={(e) => setParty('sender', 'email', e.target.value)} />
              </Field>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[14px] font-bold text-navy">Receivers Information</h3>
            <Field label="Recipient's name *">
              <Input required value={form.receiver.name} onChange={(e) => setParty('receiver', 'name', e.target.value)} />
            </Field>
            <Field label="Recipient's delivery address *">
              <Textarea rows={2} required value={form.receiver.address} onChange={(e) => setParty('receiver', 'address', e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Recipient's phone">
                <Input type="tel" value={form.receiver.phone} onChange={(e) => setParty('receiver', 'phone', e.target.value)} />
              </Field>
              <Field label="Recipient's email">
                <Input type="email" value={form.receiver.email} onChange={(e) => setParty('receiver', 'email', e.target.value)} />
              </Field>
            </div>
          </div>
        </div>
      </Card>

      <Card title={<span className="flex items-center gap-2"><span className="h-4 w-1 rounded-full bg-accent" />4. Charges and payment (for the invoice)</span>}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Currency">
            <Select value={form.currency} onChange={(e) => set('currency', e.target.value)} options={CURRENCIES} />
          </Field>
          <Field label="Shipping charge">
            <Input type="number" min={0} step="0.01" value={num('shipping_cost')} onChange={(e) => setNum('shipping_cost', e.target.value)} placeholder="0.00" />
          </Field>
          <Field label="Insurance">
            <Input type="number" min={0} step="0.01" value={num('insurance_cost')} onChange={(e) => setNum('insurance_cost', e.target.value)} placeholder="0.00" />
          </Field>
          <Field label="Customs & duties">
            <Input type="number" min={0} step="0.01" value={num('customs_cost')} onChange={(e) => setNum('customs_cost', e.target.value)} placeholder="0.00" />
          </Field>
          <Field label="Other fees">
            <Input type="number" min={0} step="0.01" value={num('other_cost')} onChange={(e) => setNum('other_cost', e.target.value)} placeholder="0.00" />
          </Field>
          <Field label="VAT rate (%)">
            <Input type="number" min={0} max={100} step="0.01" value={num('tax_rate')} onChange={(e) => setNum('tax_rate', e.target.value)} placeholder="e.g. 20" />
          </Field>
          <Field label="Payment status">
            <Select value={form.payment_status} onChange={(e) => set('payment_status', e.target.value)} options={PAYMENT_STATUSES} />
          </Field>
          <Field label="Payment method">
            <Select value={form.payment_method} onChange={(e) => set('payment_method', e.target.value)} options={PAYMENT_METHODS} emptyLabel="Not set" />
          </Field>
          <Field label="Note on the invoice" hint="e.g. payment instructions or terms." className="sm:col-span-2 lg:col-span-3">
            <Textarea rows={2} value={form.invoice_note} onChange={(e) => set('invoice_note', e.target.value)} />
          </Field>
          <div className="self-end rounded-lg bg-paper px-4 py-3 text-[13px] ring-1 ring-line">
            <div className="flex justify-between text-muted"><span>Subtotal</span><span>{fmtMoney(totals.subtotal, form.currency)}</span></div>
            <div className="flex justify-between text-muted"><span>VAT</span><span>{fmtMoney(totals.tax, form.currency)}</span></div>
            <div className="mt-1 flex justify-between border-t border-line pt-1 text-[15px] font-bold text-ink"><span>Total</span><span>{fmtMoney(totals.total, form.currency)}</span></div>
          </div>
        </div>
      </Card>

      <Card title="Notes & Remark">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Message for the customer" hint="Shown on the public tracking page.">
            <Textarea value={form.public_note} onChange={(e) => set('public_note', e.target.value)} />
          </Field>
          <Field label="Internal note" hint="Only visible to admins.">
            <Textarea value={form.internal_note} onChange={(e) => set('internal_note', e.target.value)} />
          </Field>
          <Field label="Remark" hint="Admin remark for this tracking.">
            <Textarea value={form.remark} onChange={(e) => set('remark', e.target.value)} />
          </Field>
        </div>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
        <div className="flex items-center justify-end gap-2">
          {dirty && <span className="mr-auto text-[13px] text-muted">Unsaved changes</span>}
          <Link to={id ? `/admin/shipments/${id}` : '/admin/shipments'}><Button variant="secondary">Cancel</Button></Link>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create shipment'}</Button>
        </div>
      </div>
    </form>
  )
}
