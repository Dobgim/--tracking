import type { EventInput, InvoiceShipment, PublicShipment, Shipment, ShipmentEvent, ShipmentInput, ShipmentType } from '../types'

export interface AdminUser {
  id: string
  email: string
}

export interface SiteSettings {
  /** Printed on invoices. */
  companyAddress: string
  companyVat: string
}

export interface AdminAccount {
  id: string
  email: string
  created_at: string
  last_login_at: string | null
}

/** Everything the admin dashboard and Track page need from the Node.js API. */
export interface Store {
  // auth (sessions are kept in the database; the browser only holds an HttpOnly cookie)
  currentUser(): Promise<AdminUser | null>
  signIn(email: string, password: string): Promise<AdminUser>
  signOut(): Promise<void>
  changePassword(currentPassword: string, newPassword: string): Promise<void>

  // site settings
  getSettings(): Promise<SiteSettings>
  saveSettings(input: Partial<SiteSettings>): Promise<SiteSettings>

  // admin accounts
  listAdmins(): Promise<AdminAccount[]>
  addAdmin(email: string, password: string): Promise<void>
  removeAdmin(id: string): Promise<void>

  // shipments
  listShipments(): Promise<Shipment[]>
  getShipment(id: string): Promise<Shipment | null>
  createShipment(input: ShipmentInput): Promise<Shipment>
  updateShipment(id: string, input: ShipmentInput): Promise<Shipment>
  deleteShipment(id: string): Promise<void>

  // tracking history
  listEvents(shipmentId: string): Promise<ShipmentEvent[]>
  /** Adding an update also moves the shipment to that status/location when it is the newest entry. */
  addEvent(shipmentId: string, input: EventInput): Promise<ShipmentEvent>
  updateEvent(id: string, input: EventInput): Promise<ShipmentEvent>
  deleteEvent(id: string): Promise<void>

  // shipment types
  listTypes(): Promise<ShipmentType[]>
  addType(name: string): Promise<ShipmentType>
  /** Renaming also renames it on every shipment that uses it. */
  renameType(id: string, name: string): Promise<void>
  /** Fails while shipments still use the type. */
  deleteType(id: string): Promise<void>

  // public
  track(trackingNumber: string): Promise<PublicShipment | null>
  /** The invoice for a tracking number (public, like track()). */
  invoice(trackingNumber: string): Promise<{ invoice: InvoiceShipment; company: Pick<SiteSettings, 'companyAddress' | 'companyVat'> }>
  /** Saves the measured straight-line route length (km). */
  setRoute(id: string, km: number): Promise<Shipment>
  /** Saves the admin remark for a shipment. */
  setRemark(id: string, remark: string): Promise<Shipment>
}

export class StoreError extends Error {
  status: number
  constructor(message: string, status = 0) {
    super(message)
    this.status = status
  }
}
