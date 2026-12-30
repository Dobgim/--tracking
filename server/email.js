// Email service using Nodemailer + SMTP (configured for Spaceship Spacemail by default).
// All credentials come from environment variables so no secrets are stored in code.

import nodemailer from 'nodemailer'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function env(key, fallback = '') {
  return String(process.env[key] ?? fallback).trim()
}

export function isValidEmail(email) {
  return EMAIL_RE.test(String(email ?? '').trim())
}

export function emailConfig() {
  const user = env('SMTP_USER')
  const pass = env('SMTP_PASS')
  const host = env('SMTP_HOST', 'mail.spacemail.com')
  const port = Number(env('SMTP_PORT', '465')) || 465
  const secureEnv = env('SMTP_SECURE').toLowerCase()
  const secure = secureEnv === 'true' ? true : secureEnv === 'false' ? false : port === 465
  const fromEmail = env('MAIL_FROM_EMAIL') || user || 'contact@europostal.org'
  const from = env('MAIL_FROM', `EuroPostal <${fromEmail}>`)
  const contactTo = env('CONTACT_TO', 'contact@europostal.org')
  const siteUrl = env('SITE_URL', 'https://europostal.org').replace(/\/+$/, '')
  return { host, port, secure, user, pass, from, contactTo, siteUrl, configured: Boolean(user && pass && host) }
}

export function isEmailConfigured() {
  return emailConfig().configured
}

let cachedKey = ''
let cachedTransporter = null

function getTransporter() {
  const cfg = emailConfig()
  if (!cfg.configured) return null
  const key = `${cfg.host}:${cfg.port}:${cfg.secure}:${cfg.user}:${cfg.pass}`
  if (cachedTransporter && cachedKey === key) return cachedTransporter
  cachedKey = key
  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: { user: cfg.user, pass: cfg.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  })
  return cachedTransporter
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function statusColor(status) {
  const s = String(status ?? '').toLowerCase()
  if (s === 'delivered') return { bg: '#dcfce7', text: '#166534' }
  if (s === 'on hold' || s === 'delayed') return { bg: '#fef3c7', text: '#92400e' }
  if (s === 'returned' || s === 'cancelled') return { bg: '#fee2e2', text: '#991b1b' }
  if (s === 'in transit' || s === 'out for delivery' || s === 'picked up') return { bg: '#dbeafe', text: '#1e40af' }
  return { bg: '#f1f5f9', text: '#334155' }
}

function emailLayout({ heading, preheader, bodyHtml, ctaLabel, ctaUrl }) {
  const cfg = emailConfig()
  const button = ctaLabel && ctaUrl
    ? `<div style="margin:28px 0 8px;">
         <a href="${esc(ctaUrl)}" style="display:inline-block;background:#1f4fd8;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 26px;border-radius:999px;">
           ${esc(ctaLabel)}
         </a>
       </div>`
    : ''
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${esc(heading)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader || heading)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f6fb;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="background:#0b1f4b;padding:24px 32px;color:#ffffff;">
              <div style="font-size:22px;font-weight:800;letter-spacing:-0.02em;">EuroPostal</div>
              <div style="font-size:13px;color:#cbd5e1;margin-top:4px;">Shipment Tracking &amp; Logistics</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#0b1f4b;">${esc(heading)}</h1>
              ${bodyHtml}
              ${button}
            </td>
          </tr>
          <tr>
            <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 32px;font-size:12px;line-height:1.6;color:#64748b;">
              Questions about this shipment? Reply directly to this email or contact us at
              <a href="mailto:${esc(cfg.contactTo)}" style="color:#1f4fd8;text-decoration:none;font-weight:600;">${esc(cfg.contactTo)}</a>.<br />
              &copy; ${new Date().getFullYear()} EuroPostal &middot; <a href="${esc(cfg.siteUrl)}" style="color:#64748b;text-decoration:none;">europostal.org</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function detailRow(label, value) {
  if (!value) return ''
  return `<tr>
    <td style="padding:8px 0;font-size:13px;color:#64748b;width:150px;vertical-align:top;">${esc(label)}</td>
    <td style="padding:8px 0;font-size:14px;color:#0f172a;font-weight:600;">${esc(value)}</td>
  </tr>`
}

function collectRecipients(shipment) {
  const seen = new Set()
  const list = []
  for (const role of ['sender', 'receiver']) {
    const party = shipment?.[role]
    const email = String(party?.email ?? '').trim()
    const key = email.toLowerCase()
    if (isValidEmail(email) && !seen.has(key)) {
      seen.add(key)
      list.push({ role, email, name: String(party?.name ?? '').trim() })
    }
  }
  return list
}

export async function sendMail({ to, replyTo, subject, text, html }) {
  const cfg = emailConfig()
  const transporter = getTransporter()
  if (!transporter) {
    throw new Error('Email service is not configured. Set SMTP_USER and SMTP_PASS environment variables.')
  }
  return transporter.sendMail({
    from: cfg.from,
    to,
    ...(replyTo ? { replyTo } : {}),
    subject,
    text,
    html,
  })
}

export async function sendContactEmail({ name, email, tracking, subject, message }) {
  const cfg = emailConfig()
  const cleanTracking = String(tracking ?? '').trim().toUpperCase()
  const mailSubject = String(subject ?? '').trim()
    || (cleanTracking ? `Contact request – Shipment ${cleanTracking}` : `Contact request from ${name}`)

  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#334155;">
      You received a new message from the EuroPostal website contact form.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;margin-bottom:20px;">
      ${detailRow('From', name)}
      ${detailRow('Email', email)}
      ${detailRow('Tracking number', cleanTracking)}
      ${detailRow('Subject', mailSubject)}
    </table>
    <div style="font-size:13px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:8px;">Message</div>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px;font-size:15px;line-height:1.65;color:#0f172a;white-space:pre-wrap;">${esc(message)}</div>
  `

  const text = [
    'New message from the EuroPostal contact form:',
    '',
    `From: ${name}`,
    `Email: ${email}`,
    cleanTracking ? `Tracking number: ${cleanTracking}` : null,
    `Subject: ${mailSubject}`,
    '',
    message,
  ].filter((line) => line !== null).join('\n')

  await sendMail({
    to: cfg.contactTo,
    replyTo: email,
    subject: `[Website Contact] ${mailSubject}`,
    text,
    html: emailLayout({
      heading: 'New Website Contact Message',
      preheader: `${name}: ${mailSubject}`,
      bodyHtml,
    }),
  })
}

export async function sendShipmentCreatedEmails(shipment) {
  const cfg = emailConfig()
  if (!cfg.configured) return { sent: 0, skipped: true, reason: 'not_configured' }

  const recipients = collectRecipients(shipment)
  if (recipients.length === 0) return { sent: 0, skipped: true, reason: 'no_recipients' }

  const trackUrl = `${cfg.siteUrl}/track?code=${encodeURIComponent(shipment.tracking_number)}`
  const badge = statusColor(shipment.status)
  const route = [shipment.origin, shipment.destination].filter(Boolean).join(' → ')
  const subject = `Shipment Created – ${shipment.tracking_number} (${shipment.status})`

  const results = await Promise.allSettled(
    recipients.map((recipient) => {
      const greeting = recipient.name ? `Hello ${recipient.name},` : 'Hello,'
      const bodyHtml = `
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#334155;">${esc(greeting)}</p>
        <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#334155;">
          A new shipment has been created on EuroPostal. You can follow every step of its journey using the tracking number below.
        </p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px 20px;margin-bottom:22px;">
          <div style="font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.05em;">Tracking Number</div>
          <div style="font-size:24px;font-weight:800;color:#0b1f4b;margin-top:4px;letter-spacing:0.02em;">${esc(shipment.tracking_number)}</div>
          <div style="margin-top:12px;">
            <span style="display:inline-block;background:${badge.bg};color:${badge.text};font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px;">
              ${esc(shipment.status)}
            </span>
          </div>
        </div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;">
          ${detailRow('Route', route)}
          ${detailRow('Current location', shipment.current_location || shipment.origin)}
          ${detailRow('Shipment type', [shipment.shipment_type, shipment.service_level].filter(Boolean).join(' · '))}
          ${detailRow('Sender', shipment.sender?.name)}
          ${detailRow('Receiver', shipment.receiver?.name)}
          ${detailRow('Pickup date', shipment.pickup_date)}
          ${detailRow('Est. delivery', shipment.estimated_delivery)}
          ${detailRow('Note', shipment.public_note)}
        </table>
      `
      const text = [
        greeting,
        '',
        `A new shipment has been created on EuroPostal.`,
        '',
        `Tracking Number: ${shipment.tracking_number}`,
        `Status: ${shipment.status}`,
        route ? `Route: ${route}` : null,
        shipment.current_location ? `Current Location: ${shipment.current_location}` : null,
        shipment.sender?.name ? `Sender: ${shipment.sender.name}` : null,
        shipment.receiver?.name ? `Receiver: ${shipment.receiver.name}` : null,
        shipment.estimated_delivery ? `Estimated Delivery: ${shipment.estimated_delivery}` : null,
        shipment.public_note ? `Note: ${shipment.public_note}` : null,
        '',
        `Track your shipment: ${trackUrl}`,
      ].filter((line) => line !== null).join('\n')

      return sendMail({
        to: recipient.email,
        replyTo: cfg.contactTo,
        subject,
        text,
        html: emailLayout({
          heading: 'Your Shipment Has Been Created',
          preheader: `Tracking number ${shipment.tracking_number} is now ${shipment.status}.`,
          bodyHtml,
          ctaLabel: 'Track Shipment',
          ctaUrl: trackUrl,
        }),
      })
    }),
  )

  const sent = results.filter((r) => r.status === 'fulfilled').length
  results.forEach((r, idx) => {
    if (r.status === 'rejected') {
      console.error(`[email] Failed to send created notification to ${recipients[idx].email}:`, r.reason?.message || r.reason)
    }
  })
  return { sent, total: recipients.length }
}

export async function sendShipmentStatusEmail(shipment, previousStatus, note = '') {
  const cfg = emailConfig()
  if (!cfg.configured) return { sent: 0, skipped: true, reason: 'not_configured' }

  const recipients = collectRecipients(shipment)
  if (recipients.length === 0) return { sent: 0, skipped: true, reason: 'no_recipients' }

  const trackUrl = `${cfg.siteUrl}/track?code=${encodeURIComponent(shipment.tracking_number)}`
  const oldBadge = statusColor(previousStatus)
  const newBadge = statusColor(shipment.status)
  const route = [shipment.origin, shipment.destination].filter(Boolean).join(' → ')
  const subject = `Shipment Update – ${shipment.tracking_number} is now ${shipment.status}`

  const results = await Promise.allSettled(
    recipients.map((recipient) => {
      const greeting = recipient.name ? `Hello ${recipient.name},` : 'Hello,'
      const bodyHtml = `
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#334155;">${esc(greeting)}</p>
        <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#334155;">
          The status of shipment <strong>${esc(shipment.tracking_number)}</strong> has been updated.
        </p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px 20px;margin-bottom:22px;">
          <div style="font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:10px;">Status Change</div>
          <div>
            ${previousStatus ? `<span style="display:inline-block;background:${oldBadge.bg};color:${oldBadge.text};font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px;">${esc(previousStatus)}</span><span style="display:inline-block;margin:0 8px;color:#64748b;font-weight:700;">&rarr;</span>` : ''}
            <span style="display:inline-block;background:${newBadge.bg};color:${newBadge.text};font-size:13px;font-weight:700;padding:6px 14px;border-radius:999px;">
              ${esc(shipment.status)}
            </span>
          </div>
          ${note ? `<p style="margin:14px 0 0;font-size:14px;line-height:1.5;color:#334155;">${esc(note)}</p>` : ''}
        </div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;">
          ${detailRow('Tracking number', shipment.tracking_number)}
          ${detailRow('Current location', shipment.current_location)}
          ${detailRow('Route', route)}
          ${detailRow('Est. delivery', shipment.estimated_delivery)}
          ${shipment.status === 'Delivered' ? detailRow('Delivered date', shipment.delivered_date) : ''}
          ${detailRow('Sender', shipment.sender?.name)}
          ${detailRow('Receiver', shipment.receiver?.name)}
        </table>
      `
      const text = [
        greeting,
        '',
        `The status of shipment ${shipment.tracking_number} has been updated.`,
        previousStatus ? `Previous Status: ${previousStatus}` : null,
        `New Status: ${shipment.status}`,
        note ? `Update Note: ${note}` : null,
        shipment.current_location ? `Current Location: ${shipment.current_location}` : null,
        route ? `Route: ${route}` : null,
        shipment.estimated_delivery ? `Estimated Delivery: ${shipment.estimated_delivery}` : null,
        shipment.status === 'Delivered' && shipment.delivered_date ? `Delivered Date: ${shipment.delivered_date}` : null,
        '',
        `Track your shipment: ${trackUrl}`,
      ].filter((line) => line !== null).join('\n')

      return sendMail({
        to: recipient.email,
        replyTo: cfg.contactTo,
        subject,
        text,
        html: emailLayout({
          heading: `Shipment Status: ${shipment.status}`,
          preheader: `${shipment.tracking_number} changed${previousStatus ? ` from ${previousStatus}` : ''} to ${shipment.status}.`,
          bodyHtml,
          ctaLabel: 'View Tracking Details',
          ctaUrl: trackUrl,
        }),
      })
    }),
  )

  const sent = results.filter((r) => r.status === 'fulfilled').length
  results.forEach((r, idx) => {
    if (r.status === 'rejected') {
      console.error(`[email] Failed to send status update to ${recipients[idx].email}:`, r.reason?.message || r.reason)
    }
  })
  return { sent, total: recipients.length }
}
