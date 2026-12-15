import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { brand, img } from '../data/site'
import { useTitle } from '../lib/useTitle'

// General policy text. Have it reviewed for your business and country before relying on it.
const UPDATED = 'December 2026'

function LegalPage({ title, eyebrow, image, intro, children }: { title: string; eyebrow: string; image: string; intro: string; children: ReactNode }) {
  useTitle(title)
  return (
    <>
      <PageHeader image={image} eyebrow={eyebrow} title={title}>{intro}</PageHeader>
      <section className="bg-paper px-5 py-20 md:px-8">
        <article className="mx-auto max-w-[820px] rounded-3xl bg-white p-8 ring-1 ring-line md:p-12 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-[22px] [&_h2]:font-extrabold [&_h2:first-of-type]:mt-0 [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:leading-7 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
          <p className="!mt-0 text-[13px] text-muted">Last updated: {UPDATED}</p>
          {children}
          <h2>Contact</h2>
          <p>Questions about this page? Email <a className="font-semibold text-blue hover:underline" href={`mailto:${brand.email}`}>{brand.email}</a>.</p>
        </article>
      </section>
    </>
  )
}

export function ShippingPolicy() {
  return (
    <LegalPage title="Shipping policy" eyebrow="Shipping policy" image={img.docs} intro="What we can carry, how delivery dates work and what to do if something goes wrong.">
      <h2>Prohibited items</h2>
      <p>For safety and legal reasons we cannot carry:</p>
      <ul>
        <li>Explosives, fireworks, flammable liquids and gases, and other dangerous goods</li>
        <li>Weapons, ammunition and replicas</li>
        <li>Illegal drugs and controlled substances</li>
        <li>Cash, precious metals and stones</li>
        <li>Live animals and perishable goods without suitable packaging</li>
        <li>Any item whose sending or import is prohibited by law at the origin or destination</li>
      </ul>
      <h2>Packaging</h2>
      <p>The sender is responsible for packing items securely in a sturdy box with enough cushioning, and for labelling the parcel with the full delivery address.</p>
      <h2>Delivery dates</h2>
      <p>The estimated delivery date is our best estimate when a shipment is booked. Customs checks, weather, holidays and other events outside our control can change it. The tracking page always shows the latest date.</p>
      <h2>Customs</h2>
      <p>Shipments crossing a customs border may be inspected by the authorities, and duties or taxes may be charged at the destination. Customs decisions are outside our control.</p>
      <h2>Lost or damaged shipments</h2>
      <p>If your shipment arrives damaged or has not arrived by the estimated date, email us with your tracking number, a description of the problem and photos where relevant. We will look into it and reply as soon as we can.</p>
    </LegalPage>
  )
}

export function Privacy() {
  return (
    <LegalPage title="Privacy policy" eyebrow="Privacy" image={img.handshake} intro={`How ${brand.name} uses the information needed to deliver your shipments.`}>
      <h2>What we collect</h2>
      <p>To deliver a shipment we record the sender’s name and address, the recipient’s name, delivery address and contact details, and details of the package such as weight and number of parcels. When you email us, we receive your email address and message.</p>
      <h2>How we use it</h2>
      <ul>
        <li>To collect, transport and deliver your shipment</li>
        <li>To show the shipment’s status and history on the tracking page</li>
        <li>To answer your questions and resolve problems</li>
      </ul>
      <h2>The tracking page</h2>
      <p>Anyone who has a tracking number can view that shipment’s tracking page, including the sender and recipient details shown there. Share your tracking number only with people you trust.</p>
      <h2>Sharing</h2>
      <p>We do not sell personal data. We share it only when needed to deliver the shipment, for example with customs authorities, or when the law requires it.</p>
      <h2>Maps</h2>
      <p>The live map on the tracking page is provided by Google Maps, which processes the page request under Google’s own privacy policy.</p>
      <h2>Your rights</h2>
      <p>You can ask to see, correct or delete personal data we hold about you by emailing us. We will reply within the time required by law.</p>
    </LegalPage>
  )
}

export function Terms() {
  return (
    <LegalPage title="Terms of service" eyebrow="Terms" image={img.containers} intro={`The terms that apply when you use ${brand.domain} and our tracking service.`}>
      <h2>Using this website</h2>
      <p>You may use this website to learn about our services and to track shipments using a tracking number you have been given. Do not try to access shipments that are not yours or interfere with the website.</p>
      <h2>Tracking information</h2>
      <p>We aim to keep tracking information accurate and up to date, but it is provided for information and may change. Estimated delivery dates are estimates, not guarantees.</p>
      <h2>Shipments</h2>
      <p>Shipments are carried according to our <Link to="/shipping-policy" className="font-semibold text-blue hover:underline">shipping policy</Link>, including the list of items we cannot carry.</p>
      <h2>Liability</h2>
      <p>To the extent allowed by law, we are not liable for delays or losses caused by events outside our reasonable control, such as customs decisions, severe weather or strikes.</p>
      <h2>Changes</h2>
      <p>We may update these terms from time to time. The date at the top of this page shows when they last changed.</p>
    </LegalPage>
  )
}
