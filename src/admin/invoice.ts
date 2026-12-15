// Builds a printable A4 PDF invoice for a shipment, with a QR code that opens its tracking page.
// jsPDF and qrcode are loaded only when an invoice is downloaded.

import { brand } from '../data/site'
import type { SiteSettings } from '../lib/store'
import { fmtMoney, invoiceTotals, place, type InvoiceShipment, type Shipment } from '../lib/types'


type RGB = [number, number, number]
const NAVY: RGB = [11, 29, 58]
const BLUE: RGB = [31, 79, 216]
const GOLD: RGB = [242, 183, 5]
const INK: RGB = [15, 23, 42]
const MUTED: RGB = [100, 116, 139]
const LINE: RGB = [226, 232, 240]
const PAPER: RGB = [246, 248, 251]

const STATUS_COLORS: Record<string, { bg: RGB; fg: RGB }> = {
  Paid: { bg: [220, 252, 231], fg: [21, 128, 61] },
  Unpaid: { bg: [254, 243, 199], fg: [146, 64, 14] },
  'Partially paid': { bg: [219, 234, 254], fg: [29, 78, 216] },
  Refunded: { bg: [241, 245, 249], fg: [71, 85, 105] },
}

export const invoiceNumber = (s: Pick<Shipment, 'tracking_number'>) => `INV-${s.tracking_number.replace(/^EP-/, '')}`

/** jsPDF's built-in fonts use the Windows-1252 character set; swap characters it cannot draw. */
const clean = (t: string) =>
  String(t ?? '')
    .replace(/[   ]/g, ' ')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/→/g, '->')

const fmtDate = (d: string) => (d ? new Date(d.length === 10 ? `${d}T00:00:00` : d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-')

/** The logo SVG drawn onto a canvas, as a PNG data URL. */
function logoPng(): Promise<string | null> {
  return new Promise((resolve) => {
    const im = new Image()
    im.onload = () => {
      const c = document.createElement('canvas')
      c.width = c.height = 256
      c.getContext('2d')!.drawImage(im, 0, 0, 256, 256)
      resolve(c.toDataURL('image/png'))
    }
    im.onerror = () => resolve(null)
    im.src = '/favicon.svg'
  })
}

export async function downloadInvoice(s: InvoiceShipment, settings: Pick<SiteSettings, 'companyAddress' | 'companyVat'>) {
  const [{ jsPDF }, QRCode, logo] = await Promise.all([import('jspdf'), import('qrcode'), logoPng()])
  const trackUrl = `${window.location.origin}/track?code=${encodeURIComponent(s.tracking_number)}`
  const qr = await QRCode.toDataURL(trackUrl, { margin: 1, width: 360, errorCorrectionLevel: 'M', color: { dark: '#0b1d3a', light: '#ffffff' } })

  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = 210
  const H = 297
  const M = 16
  const no = invoiceNumber(s)
  const money = (n: number) => clean(fmtMoney(n, s.currency))
  const totals = invoiceTotals(s)

  const color = (c: RGB) => doc.setTextColor(c[0], c[1], c[2])
  const font = (size: number, style: 'normal' | 'bold' = 'normal', c: RGB = INK) => {
    doc.setFont('helvetica', style)
    doc.setFontSize(size)
    color(c)
  }
  const text = (t: string, x: number, y: number, opts?: { align?: 'left' | 'right' | 'center'; maxWidth?: number }) => doc.text(clean(t), x, y, opts)
  const label = (t: string, x: number, y: number, align: 'left' | 'right' = 'left') => {
    font(7.5, 'bold', MUTED)
    doc.setCharSpace(0.4)
    text(t.toUpperCase(), x, y, { align })
    doc.setCharSpace(0)
  }
  /** Writes wrapped lines and returns the y below them. */
  const lines = (t: string, x: number, y: number, width: number, size = 9.5, style: 'normal' | 'bold' = 'normal', c: RGB = INK) => {
    font(size, style, c)
    const parts = doc.splitTextToSize(clean(t), width) as string[]
    doc.text(parts, x, y)
    return y + parts.length * size * 0.42
  }

  doc.setProperties({ title: `${brand.name} invoice ${no}`, subject: `Invoice for shipment ${s.tracking_number}`, author: brand.name, creator: brand.name })

  /* ── Header band ─────────────────────────────────────────── */
  doc.setFillColor(...NAVY)
  doc.rect(0, 0, W, 40, 'F')
  doc.setFillColor(...GOLD)
  doc.rect(0, 40, W, 1.4, 'F')
  if (logo) doc.addImage(logo, 'PNG', M, 11, 16, 16)
  font(19, 'bold', [255, 255, 255])
  text('Euro', M + 20, 20.5)
  const euroW = doc.getTextWidth('Euro')
  color(GOLD)
  text('Postal', M + 20 + euroW, 20.5)
  font(8.5, 'normal', [190, 200, 220])
  text(`${brand.domain}   |   ${brand.email}`, M + 20, 26.5)

  font(26, 'bold', [255, 255, 255])
  doc.setCharSpace(1.2)
  text('INVOICE', W - M, 21, { align: 'right' })
  doc.setCharSpace(0)
  font(9.5, 'normal', [190, 200, 220])
  text(no, W - M, 28, { align: 'right' })

  /* ── From / invoice details ──────────────────────────────── */
  let y = 54
  label('From', M, y)
  let yl = lines(brand.name, M, y + 6, 90, 11, 'bold')
  if (settings.companyAddress) yl = lines(settings.companyAddress, M, yl + 0.5, 90, 9.5, 'normal', [51, 65, 85])
  yl = lines(brand.email, M, yl + 0.5, 90, 9.5, 'normal', [51, 65, 85])
  yl = lines(brand.domain, M, yl, 90, 9.5, 'normal', [51, 65, 85])
  if (settings.companyVat) yl = lines(settings.companyVat, M, yl, 90, 9.5, 'normal', [51, 65, 85])

  const bx = 118
  const RH = 6.3
  const bw = W - M - bx
  const rows: [string, string][] = [
    ['Invoice number', no],
    ['Invoice date', fmtDate(s.created_at)],
    ['Due date', s.payment_status === 'Paid' ? 'Paid' : 'Due on receipt'],
    ['Tracking number', s.tracking_number],
    ['Payment method', s.payment_method || '-'],
  ]
  doc.setFillColor(...PAPER)
  doc.setDrawColor(...LINE)
  doc.roundedRect(bx, y - 5, bw, rows.length * RH + 17, 2.5, 2.5, 'FD')
  rows.forEach(([k, v], i) => {
    font(8.5, 'normal', MUTED)
    text(k, bx + 5, y + 2 + i * RH)
    font(9, 'bold', INK)
    text(v, bx + bw - 5, y + 2 + i * RH, { align: 'right' })
  })
  // payment status pill
  const st = STATUS_COLORS[s.payment_status] ?? STATUS_COLORS.Unpaid
  const py = y + 2 + rows.length * RH + 1
  font(8.5, 'normal', MUTED)
  text('Payment status', bx + 5, py + 1)
  font(8.5, 'bold', st.fg)
  const pw = doc.getTextWidth(s.payment_status.toUpperCase()) + 8
  doc.setFillColor(...st.bg)
  doc.roundedRect(bx + bw - 5 - pw, py - 3.2, pw, 5.8, 2.9, 2.9, 'F')
  doc.setCharSpace(0.3)
  text(s.payment_status.toUpperCase(), bx + bw - 5 - pw / 2, py + 1, { align: 'center' })
  doc.setCharSpace(0)

  if (s.payment_status === 'Paid') {
    // faint "PAID" stamp in the space beside the company details
    doc.saveGraphicsState()
    doc.setGState(new (doc as unknown as { GState: new (o: object) => unknown }).GState({ opacity: 0.18 }) as never)
    doc.setDrawColor(21, 128, 61)
    doc.setLineWidth(1.1)
    font(30, 'bold', [21, 128, 61])
    doc.text('PAID', 88, y + 24, { align: 'center', angle: 12 })
    doc.restoreGraphicsState()
  }

  /* ── Bill to / Ship to ───────────────────────────────────── */
  y = Math.max(yl, y + rows.length * RH + 17) + 7
  const colW = (W - 2 * M - 10) / 2
  const party = (title: string, x: number, name: string, address: string, extra: string[]) => {
    doc.setFillColor(...BLUE)
    doc.rect(x, y - 3.2, 1.2, 4.2, 'F')
    label(title, x + 3.5, y)
    let yy = lines(name || '-', x, y + 6.5, colW, 11, 'bold')
    if (address) yy = lines(address, x, yy + 0.5, colW, 9.5, 'normal', [51, 65, 85])
    for (const e of extra.filter(Boolean)) yy = lines(e, x, yy, colW, 9.5, 'normal', [51, 65, 85])
    return yy
  }
  const yA = party('Bill to (sender)', M, s.sender.name, s.sender.address, [s.sender.email, s.sender.phone])
  const yB = party('Ship to (recipient)', M + colW + 10, s.receiver.name, s.receiver.address, [s.receiver.phone, s.receiver.email])
  y = Math.max(yA, yB) + 6

  /* ── Shipment details band ───────────────────────────────── */
  const cells: [string, string][] = [
    ['From', place(s.origin_city, s.origin_country) || s.origin],
    ['To', place(s.destination_city, s.destination_country) || s.destination],
    ['Shipping method', s.service_level],
    ['Shipment type', s.shipment_type],
    ['Parcels', String(s.quantity)],
    ['Weight', s.weight_kg != null ? `${s.weight_kg} kg` : '-'],
    ['Shipment date', fmtDate(s.pickup_date)],
    ['Estimated delivery', fmtDate(s.estimated_delivery)],
  ]
  const cw = (W - 2 * M) / 4
  doc.setFillColor(...PAPER)
  doc.setDrawColor(...LINE)
  doc.roundedRect(M, y, W - 2 * M, 28, 2.5, 2.5, 'FD')
  cells.forEach(([k, v], i) => {
    const cx = M + 5 + (i % 4) * cw
    const cy = y + 6.5 + Math.floor(i / 4) * 12.5
    label(k, cx, cy)
    font(9.5, 'bold', INK)
    const t = doc.splitTextToSize(clean(v || '-'), cw - 7) as string[]
    doc.text(t[0] + (t.length > 1 ? '...' : ''), cx, cy + 5)
  })
  y += 34

  /* ── Charges table ───────────────────────────────────────── */
  const n = (v: number | null) => (v != null && Number.isFinite(v) ? v : 0)
  const items: [string, string, number][] = [
    ['Shipping charge', `${s.service_level} ${s.shipment_type.toLowerCase()}, ${s.quantity} parcel${s.quantity === 1 ? '' : 's'}${s.weight_kg != null ? `, ${s.weight_kg} kg` : ''}`, n(s.shipping_cost)],
  ]
  if (n(s.insurance_cost)) items.push(['Insurance', 'Shipment insurance cover', n(s.insurance_cost)])
  if (n(s.customs_cost)) items.push(['Customs & duties', 'Customs clearance, duties and taxes', n(s.customs_cost)])
  if (n(s.other_cost)) items.push(['Other fees', 'Additional handling and services', n(s.other_cost)])

  doc.setFillColor(...NAVY)
  doc.roundedRect(M, y, W - 2 * M, 9, 1.5, 1.5, 'F')
  font(8, 'bold', [255, 255, 255])
  doc.setCharSpace(0.4)
  text('DESCRIPTION', M + 5, y + 5.9)
  text('DETAILS', M + 62, y + 5.9)
  text('AMOUNT', W - M - 5, y + 5.9, { align: 'right' })
  doc.setCharSpace(0)
  y += 9
  items.forEach(([d, det, amt], i) => {
    if (i % 2 === 1) {
      doc.setFillColor(...PAPER)
      doc.rect(M, y, W - 2 * M, 10, 'F')
    }
    font(9.5, 'bold', INK)
    text(d, M + 5, y + 6.4)
    font(9, 'normal', [51, 65, 85])
    const t = doc.splitTextToSize(clean(det), 80) as string[]
    doc.text(t[0], M + 62, y + 6.4)
    font(9.5, 'bold', INK)
    text(money(amt), W - M - 5, y + 6.4, { align: 'right' })
    y += 10
  })
  doc.setDrawColor(...LINE)
  doc.line(M, y, W - M, y)

  /* ── QR code + totals ────────────────────────────────────── */
  y += 6
  const qrSize = 30
  doc.setDrawColor(...LINE)
  doc.roundedRect(M, y, qrSize + 6, qrSize + 6, 2.5, 2.5, 'S')
  doc.addImage(qr, 'PNG', M + 3, y + 3, qrSize, qrSize)
  font(10, 'bold', INK)
  text('Scan to track', M + qrSize + 12, y + 8)
  lines('Scan this code with your phone camera to open the live tracking page for this shipment.', M + qrSize + 12, y + 13.5, 52, 8.5, 'normal', MUTED)
  font(7.5, 'normal', BLUE)
  const shownUrl = trackUrl.replace(/^https?:\/\//, '')
  const urlLines = doc.splitTextToSize(shownUrl, 62) as string[]
  doc.textWithLink(urlLines[0], M + qrSize + 12, y + 29, { url: trackUrl })
  if (urlLines[1]) doc.text(urlLines.slice(1), M + qrSize + 12, y + 32.5)

  const tx = 128
  const trow = (k: string, v: string, yy: number) => {
    font(9.5, 'normal', MUTED)
    text(k, tx, yy)
    font(9.5, 'bold', INK)
    text(v, W - M - 5, yy, { align: 'right' })
  }
  trow('Subtotal', money(totals.subtotal), y + 6)
  trow(`VAT (${n(s.tax_rate)}%)`, money(totals.tax), y + 13)
  doc.setFillColor(...NAVY)
  doc.roundedRect(tx - 5, y + 18, W - M - tx + 5, 13, 2, 2, 'F')
  font(10.5, 'bold', [255, 255, 255])
  text('Total', tx, y + 26.3)
  font(13, 'bold', GOLD)
  text(money(totals.total), W - M - 5, y + 26.6, { align: 'right' })
  font(8.5, 'normal', MUTED)
  text(`Amounts in ${s.currency}`, W - M - 5, y + 36, { align: 'right' })

  /* ── Notes ───────────────────────────────────────────────── */
  const footerTop = H - 22
  const drawFooter = () => {
    doc.setDrawColor(...LINE)
    doc.line(M, footerTop, W - M, footerTop)
    font(10, 'bold', NAVY)
    text(`Thank you for shipping with ${brand.name}.`, M, footerTop + 7)
    font(8.5, 'normal', MUTED)
    text(`Questions about this invoice? Email ${brand.email} and quote ${no}.`, M, footerTop + 12.5)
    text(brand.domain, W - M, footerTop + 7, { align: 'right' })
    text(`Issued ${fmtDate(new Date().toISOString())}`, W - M, footerTop + 12.5, { align: 'right' })
    doc.setFillColor(...GOLD)
    doc.rect(0, H - 3, W, 3, 'F')
  }
  y += qrSize + 6 + 4
  if (s.invoice_note) {
    font(9.5)
    const noteLines = doc.splitTextToSize(clean(s.invoice_note), W - 2 * M - 10) as string[]
    const boxH = noteLines.length * 4.2 + 9
    if (y + boxH > footerTop - 2) {
      drawFooter()
      doc.addPage()
      y = M + 4
    }
    doc.setFillColor(...PAPER)
    doc.setDrawColor(...LINE)
    doc.roundedRect(M, y, W - 2 * M, boxH, 2.5, 2.5, 'FD')
    label('Notes', M + 5, y + 4.6)
    lines(s.invoice_note, M + 5, y + 9.2, W - 2 * M - 10, 9.5, 'normal', [51, 65, 85])
  }

  drawFooter()

  doc.save(`EuroPostal-Invoice-${no}.pdf`)
}
