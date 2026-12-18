import type { EventInput, InvoiceShipment, PublicShipment, Shipment, ShipmentEvent, ShipmentInput, ShipmentType } from '../types'
import { StoreError, type AdminAccount, type AdminUser, type SiteSettings, type Store } from './types'

export { StoreError } from './types'
export type { AdminAccount, AdminUser, SiteSettings, Store } from './types'

/** Calls the Node.js API (server/app.js). */
async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method: init.method ?? 'GET',
      credentials: 'same-origin',
      headers: init.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    })
  } catch {
    throw new StoreError('Cannot reach the server. Check your connection and try again.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new StoreError(data.error || `Request failed (${res.status}).`, res.status)
  return data as T
}

const enc = encodeURIComponent

export const store: Store = {
  async currentUser() {
    return (await api<{ user: AdminUser | null }>('/admin/me')).user
  },
  async signIn(email, password) {
    return (await api<{ user: AdminUser }>('/admin/login', { method: 'POST', body: { email, password } })).user
  },
  async signOut() {
    await api('/admin/logout', { method: 'POST', body: {} })
  },
  async changePassword(currentPassword, newPassword) {
    await api('/admin/password', { method: 'POST', body: { currentPassword, newPassword } })
  },

  async getSettings() {
    return (await api<{ settings: SiteSettings }>('/admin/settings')).settings
  },
  async saveSettings(input) {
    return (await api<{ settings: SiteSettings }>('/admin/settings', { method: 'PUT', body: input })).settings
  },

  async listAdmins() {
    return (await api<{ admins: AdminAccount[] }>('/admin/admins')).admins
  },
  async addAdmin(email, password) {
    await api('/admin/admins', { method: 'POST', body: { email, password } })
  },
  async removeAdmin(id) {
    await api(`/admin/admins/${enc(id)}`, { method: 'DELETE' })
  },

  async listShipments() {
    return (await api<{ shipments: Shipment[] }>('/admin/shipments')).shipments
  },
  async getShipment(id) {
    return (await api<{ shipment: Shipment | null }>(`/admin/shipments/${enc(id)}`)).shipment
  },
  async createShipment(input: ShipmentInput) {
    return (await api<{ shipment: Shipment }>('/admin/shipments', { method: 'POST', body: input })).shipment
  },
  async updateShipment(id, input) {
    return (await api<{ shipment: Shipment }>(`/admin/shipments/${enc(id)}`, { method: 'PUT', body: input })).shipment
  },
  async deleteShipment(id) {
    await api(`/admin/shipments/${enc(id)}`, { method: 'DELETE' })
  },

  async listEvents(shipmentId) {
    return (await api<{ events: ShipmentEvent[] }>(`/admin/shipments/${enc(shipmentId)}/events`)).events
  },
  async addEvent(shipmentId, input: EventInput) {
    return (await api<{ event: ShipmentEvent }>(`/admin/shipments/${enc(shipmentId)}/events`, { method: 'POST', body: input })).event
  },
  async updateEvent(id, input) {
    return (await api<{ event: ShipmentEvent }>(`/admin/events/${enc(id)}`, { method: 'PUT', body: input })).event
  },
  async deleteEvent(id) {
    await api(`/admin/events/${enc(id)}`, { method: 'DELETE' })
  },

  async listTypes() {
    return (await api<{ types: ShipmentType[] }>('/admin/types')).types
  },
  async addType(name) {
    return (await api<{ type: ShipmentType }>('/admin/types', { method: 'POST', body: { name } })).type
  },
  async renameType(id, name) {
    await api(`/admin/types/${enc(id)}`, { method: 'PUT', body: { name } })
  },
  async deleteType(id) {
    await api(`/admin/types/${enc(id)}`, { method: 'DELETE' })
  },

  async track(code) {
    return (await api<{ shipment: PublicShipment | null }>(`/track/${enc(code.trim())}`)).shipment
  },
  async invoice(code) {
    return api<{ invoice: InvoiceShipment; company: Pick<SiteSettings, 'companyAddress' | 'companyVat'> }>(`/track/${enc(code.trim())}/invoice`)
  },
  async setRoute(id, km) {
    return (await api<{ shipment: Shipment }>(`/admin/shipments/${enc(id)}/route`, { method: 'PUT', body: { route_km: km } })).shipment
  },
  async setRemark(id, remark) {
    return (await api<{ shipment: Shipment }>(`/admin/shipments/${enc(id)}/remark`, { method: 'PUT', body: { remark } })).shipment
  },
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.')
