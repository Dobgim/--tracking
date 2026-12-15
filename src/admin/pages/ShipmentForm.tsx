import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { errorMessage, store } from '../../lib/store'
import {
  SERVICE_LEVELS,
  STATUSES,
  STATUS_PROGRESS,
  emptyShipment,
  newTrackingNumber,
  type Party,
  type ShipmentInput,
  type Status,
} from '../../lib/types'
import { Button, Card, ErrorBox, Field, Input, Select, Spinner, Textarea, useUI } from '../ui'

type NumKey = 'weight_kg'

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
  const setNum = (k: NumKey, v: string) => set(k, v === '' ? null : Math.max(0, Number(v)))
  const setStatus = (s: Status) => {
    const p = STATUS_PROGRESS[s]
    const today = new Date().toISOString().slice(0, 10)
    setForm({ ...form, status: s, progress: p >= 0 ? p : form.progress, delivered_date: s === 'Delivered' && !form.delivered_date ? today : form.delivered_date })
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
        <Field label="Current package location" hint="Include the city and country (e.g. Lyon, France) so the package shows in the right place on the live map." className="lg:col-span-2">
          <Input value={form.current_location} onChange={(e) => set('current_location', e.target.value)} placeholder="Where the package is now" />
        </Field>
        <Field label={`Journey progress: ${form.progress}%`} className="lg:col-span-2">
          <input type="range" min={0} max={100} step={5} value={form.progress} onChange={(e) => set('progress', Number(e.target.value))} className="mt-2 w-full accent-[#1f4fd8]" />
        </Field>
        <p className="text-[12px] text-muted sm:col-span-2 lg:col-span-4">The last tracking update is recorded automatically each time the shipment or its history changes.</p>
      </Section>

      <Section title="2. Package details">
        <Field label="Shipment type">
          <Select value={form.shipment_type} onChange={(e) => set('shipment_type', e.target.value)} options={typeOptions} required />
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
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Sender's name *">
            <Input required value={form.sender.name} onChange={(e) => setParty('sender', 'name', e.target.value)} />
          </Field>
          <Field label="Recipient's name *">
            <Input required value={form.receiver.name} onChange={(e) => setParty('receiver', 'name', e.target.value)} />
          </Field>
          <Field label="Sender's address">
            <Textarea rows={2} value={form.sender.address} onChange={(e) => setParty('sender', 'address', e.target.value)} />
          </Field>
          <Field label="Recipient's delivery address *">
            <Textarea rows={2} required value={form.receiver.address} onChange={(e) => setParty('receiver', 'address', e.target.value)} />
          </Field>
          <div className="hidden md:block" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Recipient's phone">
              <Input type="tel" value={form.receiver.phone} onChange={(e) => setParty('receiver', 'phone', e.target.value)} />
            </Field>
            <Field label="Recipient's email">
              <Input type="email" value={form.receiver.email} onChange={(e) => setParty('receiver', 'email', e.target.value)} />
            </Field>
          </div>
        </div>
      </Card>

      <Card title="Notes">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Message for the customer" hint="Shown on the public tracking page.">
            <Textarea value={form.public_note} onChange={(e) => set('public_note', e.target.value)} />
          </Field>
          <Field label="Internal note" hint="Only visible to admins.">
            <Textarea value={form.internal_note} onChange={(e) => set('internal_note', e.target.value)} />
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
