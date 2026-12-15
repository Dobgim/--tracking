# EuroPostal (europostal.org) — React + TypeScript + Tailwind

Public site for EuroPostal with shipment tracking, plus an **admin dashboard** for managing shipments and a public **Track** page that shows them.

- **Frontend:** React + TypeScript + Tailwind (Vite), in `src/`.
- **Backend:** Node.js + Express, in `server/` (runs on Vercel through `api/index.js`).
- **Database:** PostgreSQL via `DATABASE_URL`. Locally, without it, a built-in PostgreSQL (PGlite) keeps data in `.data/`.

```bash
npm install
npm run admin:create -- you@example.com "your password"   # first admin account (saved in the database)
npm run dev      # site http://localhost:5320, admin http://localhost:5320/admin, API on :4320
npm run build    # production files in dist/
```

## Admin dashboard (`/admin`)

- **Overview** — counts by status, recently updated shipments, overdue deliveries, quick find by tracking number.
- **Shipments** — search, filter by status or type, sort, pagination, change status straight from the list,
  select several and delete, export to CSV.
- **New / Edit shipment** — three sections:
  1. *Shipment information*: tracking number (blank = generated, format `EP-2026-XXXXXXX`), status, shipment date,
     estimated delivery date, origin country and city, destination country and city, current location, progress %.
  2. *Package details*: shipment type, weight, number of parcels, shipping method (Standard, Express or Priority).
  3. *Sender and recipient*: sender's name and address, recipient's name, delivery address, phone and email.
  Plus a message shown to the customer and an internal note.
- **Shipment page** — every detail, progress bar, tracking history (add, edit, delete updates), copy the customer
  tracking link, view it as the customer sees it, print, edit, delete.
- **Shipment types** — add, rename (renames it on every shipment) and delete (blocked while shipments use it).

Changing the status adds a history entry. Posting the newest tracking update also moves the shipment to that
status and location and sets its progress.

### Admin login (stored in the database)

- `admins`: each admin's email and an scrypt hash of the password (never the password itself).
- `admin_sessions`: one row per signed-in browser, holding only a SHA-256 hash of the HttpOnly cookie token.
  Sessions last 7 days. Signing out deletes the row, and changing the password signs out the admin's other browsers.
- `login_attempts`: 5 wrong passwords from one IP within 15 minutes locks logins from it for 15 minutes.
- **Admins & Password** page: change your password, add or remove admins.
- Command line: `npm run admin:create -- <email> <password>` and `npm run admin:password -- <email> <new password>`.

### Live map (Google Maps)

The tracking page and each shipment page in the dashboard show a live map: **red marker = origin**,
**blue marker = destination**, and the package (gold marker with its status) at its current location.
When an admin changes the status or location, the map follows; the public tracking page refreshes every 30 seconds.

- The key comes from the `GOOGLE_MAPS_KEY` environment variable (`.env.local` locally, Vercel → Settings →
  Environment Variables live). It is not in the code and is not shown in the admin dashboard.
- In Google Cloud enable **Maps JavaScript API** and **Geocoding API**, and restrict the key to the websites
  `europostal.org/*`, `*.europostal.org/*` and `localhost:5320/*`.
- Enter locations as "City, Country" (e.g. *Lyon, France*) so they are found on the map. If a location
  cannot be found, the package is placed along the route according to its progress.

## Deploying on Vercel

1. Import the GitHub repo in Vercel (framework: Vite; `vercel.json` is already set up).
2. **Storage → Create → Neon (Postgres)** and connect it to the project. This adds `DATABASE_URL`.
3. **Settings → Environment Variables:** add `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The first admin is created
   from them the first time someone signs in while the admins table is empty. After that the password is
   checked against the database only, so change it from the dashboard and you can delete `ADMIN_PASSWORD`.
4. Redeploy, then add the domain `europostal.org` under **Settings → Domains**.
5. Admin dashboard: `https://europostal.org/admin`. Sign in and paste the Google Maps key under **Settings**.

Visitors can only use `GET /api/track/<code>`, which returns one shipment by its tracking number. It includes the
sender's name and address and the recipient's name, address and contact details (shown on the Track page), but never
the internal note. Every `/api/admin/*` route needs a signed-in admin.

## Where things live

| What | File |
| --- | --- |
| All public-site text, links, the support email, FAQs | `src/data/site.ts` |
| Shipment fields, statuses, default progress per status | `src/lib/types.ts` |
| API client used by the pages | `src/lib/store/` |
| Node.js API, login, database schema | `server/` |
| Admin dashboard | `src/admin/` |
| Brand colours, font, animations | `src/index.css` (`@theme` block) |
| Header, footer, logo, icons, track form | `src/components/` |
| Pages | `src/pages/` |
| Images and logo | `public/img/`, `public/favicon.svg` |

## Pages

Home, Track, Services (with sections per service), How It Works, Industries, About, FAQ, Contact,
Shipping policy, Privacy policy, Terms of service. The Shipping, Privacy and Terms texts are general
templates; have them checked for your business and country.

Photos in `public/img/photos/` are royalty-free stock from Pexels (Pexels License).

## Other notes

- The only contact shown on the site is the email in `brand.email` (`src/data/site.ts`). There is no live chat,
  WhatsApp or phone number.
- The contact form opens the visitor's email app (mailto). No server needed.
