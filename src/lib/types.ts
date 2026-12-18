// Shipment data model shared by the admin dashboard, the data stores and the public Track page.

export const STATUSES = [
  'Pending',
  'Processing',
  'Picked Up',
  'In Transit',
  'Customs Clearance',
  'Out for Delivery',
  'Delivered',
  'On Hold',
  'Delayed',
  'Returned',
  'Cancelled',
] as const
export type Status = (typeof STATUSES)[number]

/** Default progress (%) suggested when a status is picked. The admin can still override it. */
export const STATUS_PROGRESS: Record<Status, number> = {
  Pending: 0,
  Processing: 10,
  'Picked Up': 25,
  'In Transit': 50,
  'Customs Clearance': 65,
  'Out for Delivery': 85,
  Delivered: 100,
  'On Hold': -1,
  Delayed: -1,
  Returned: -1,
  Cancelled: -1,
}

/** Tailwind classes for the status badge. */
export const STATUS_STYLE: Record<Status, string> = {
  Pending: 'bg-slate-100 text-slate-700 ring-slate-300',
  Processing: 'bg-sky-50 text-sky-700 ring-sky-200',
  'Picked Up': 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'In Transit': 'bg-blue-50 text-blue-700 ring-blue-200',
  'Customs Clearance': 'bg-violet-50 text-violet-700 ring-violet-200',
  'Out for Delivery': 'bg-cyan-50 text-cyan-800 ring-cyan-200',
  Delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'On Hold': 'bg-amber-50 text-amber-800 ring-amber-200',
  Delayed: 'bg-orange-50 text-orange-700 ring-orange-200',
  Returned: 'bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200',
  Cancelled: 'bg-red-50 text-red-700 ring-red-200',
}

/** Shipping method. */
export const SERVICE_LEVELS = ['Standard', 'Express', 'Priority'] as const

export const CURRENCIES = ['EUR', 'GBP', 'USD', 'CHF', 'PLN', 'SEK', 'NOK', 'DKK', 'CZK', 'HUF', 'RON', 'CAD', 'AUD', 'AED', 'XAF', 'NGN', 'GHS', 'ZAR'] as const
export const PAYMENT_STATUSES = ['Unpaid', 'Paid', 'Partially paid', 'Refunded'] as const
export const PAYMENT_METHODS = ['', 'Bank transfer', 'Card', 'Cash', 'PayPal', 'Other'] as const

export const DEFAULT_TYPES = ['Parcel', 'Document', 'Air Freight', 'Ocean Freight', 'Road Freight', 'Pallet']

export interface Party {
  name: string
  email: string
  phone: string
  address: string
}

export const emptyParty = (): Party => ({ name: '', email: '', phone: '', address: '' })

/** Everything the admin edits. Dates are 'YYYY-MM-DD' strings ('' = not set). */
export interface ShipmentInput {
  tracking_number: string // '' = generate automatically
  status: Status
  // package details
  shipment_type: string
  service_level: string // shipping method
  transport_mode: string // Road | Rail | Sea | Air — sets how fast the package moves
  quantity: number // number of parcels
  weight_kg: number | null
  // route
  origin_country: string
  origin_city: string
  destination_country: string
  destination_city: string
  /** "City, Country" — filled in from the fields above when saving. */
  origin: string
  destination: string
  current_location: string
  progress: number
  /** Set when the admin moved the progress slider by hand. */
  progress_manual?: boolean
  // people (sender uses name + address; recipient uses all four)
  sender: Party
  receiver: Party
  // dates
  pickup_date: string // shipment date
  estimated_delivery: string
  delivered_date: string // set automatically when the status becomes Delivered
  // charges and payment (used for the invoice)
  currency: string
  shipping_cost: number | null
  insurance_cost: number | null
  customs_cost: number | null
  other_cost: number | null
  tax_rate: number | null // VAT %, e.g. 20
  payment_status: string
  payment_method: string
  invoice_note: string
  // notes
  public_note: string
  internal_note: string
  remark: string
}

export type MoneyKey = 'shipping_cost' | 'insurance_cost' | 'customs_cost' | 'other_cost'

/** Subtotal, VAT and total for the invoice. */
export function invoiceTotals(s: Pick<ShipmentInput, MoneyKey | 'tax_rate'>) {
  const n = (v: number | null) => (v != null && Number.isFinite(v) ? v : 0)
  const subtotal = n(s.shipping_cost) + n(s.insurance_cost) + n(s.customs_cost) + n(s.other_cost)
  const tax = Math.round(subtotal * n(s.tax_rate)) / 100
  return { subtotal, tax, total: subtotal + tax }
}

export const fmtMoney = (n: number, currency: string) => {
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: currency || 'EUR' }).format(n)
  } catch {
    return `${n.toFixed(2)} ${currency}`
  }
}

/** Movement fields the server keeps (see src/lib/movement.ts). */
export interface MovementFields {
  route_km: number | null
  move_from: number
  moving_since: string | null
  server_time?: string
}

export interface Shipment extends ShipmentInput, MovementFields {
  id: string
  created_at: string
  updated_at: string
}

/** The shipment fields an invoice needs (the admin passes a full Shipment, /track a public copy). */
export type InvoiceShipment = Pick<
  Shipment,
  | 'tracking_number' | 'created_at' | 'shipment_type' | 'service_level' | 'quantity' | 'weight_kg'
  | 'origin' | 'destination' | 'origin_city' | 'origin_country' | 'destination_city' | 'destination_country'
  | 'pickup_date' | 'estimated_delivery' | 'currency' | 'shipping_cost' | 'insurance_cost' | 'customs_cost'
  | 'other_cost' | 'tax_rate' | 'payment_status' | 'payment_method' | 'invoice_note' | 'sender' | 'receiver'
>

export interface ShipmentEvent {
  id: string
  shipment_id: string
  date: string // ISO timestamp
  status: Status
  location: string
  note: string
}

export type EventInput = Omit<ShipmentEvent, 'id' | 'shipment_id'>

export interface ShipmentType {
  id: string
  name: string
  count?: number
}

/** What a visitor sees on /track. No sender contact details or internal notes. */
export interface PublicShipment extends MovementFields {
  transport_mode: string
  tracking_number: string
  status: Status
  shipment_type: string
  service_level: string
  quantity: number
  weight_kg: number | null
  origin_country: string
  origin_city: string
  destination_country: string
  destination_city: string
  current_location: string
  progress: number
  sender_name: string
  sender_address: string
  sender_phone: string
  sender_email: string
  receiver_name: string
  receiver_address: string
  receiver_phone: string
  receiver_email: string
  pickup_date: string
  estimated_delivery: string
  delivered_date: string
  public_note: string
  remark: string
  updated_at: string
  events: Omit<ShipmentEvent, 'id' | 'shipment_id'>[]
}

export const emptyShipment = (): ShipmentInput => ({
  tracking_number: '',
  status: 'Pending',
  shipment_type: DEFAULT_TYPES[0],
  service_level: 'Standard',
  transport_mode: 'Road',
  quantity: 1,
  weight_kg: null,
  origin_country: '',
  origin_city: '',
  destination_country: '',
  destination_city: '',
  origin: '',
  destination: '',
  current_location: '',
  progress: 0,
  sender: emptyParty(),
  receiver: emptyParty(),
  pickup_date: new Date().toISOString().slice(0, 10),
  estimated_delivery: '',
  delivered_date: '',
  currency: 'EUR',
  shipping_cost: null,
  insurance_cost: null,
  customs_cost: null,
  other_cost: null,
  tax_rate: null,
  payment_status: 'Unpaid',
  payment_method: '',
  invoice_note: '',
  public_note: '',
  internal_note: '',
  remark: '',
})

export const place = (city: string, country: string) => [city.trim(), country.trim()].filter(Boolean).join(', ')

/** EP-<year>-<7 random letters/digits>. */
export function newTrackingNumber(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const rand = crypto.getRandomValues(new Uint32Array(7))
  return `EP-${new Date().getFullYear()}-${Array.from(rand, (n) => chars[n % chars.length]).join('')}`
}

export const normalizeTracking = (s: string) => s.toUpperCase().replace(/\s+/g, '')
