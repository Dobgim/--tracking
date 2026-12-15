import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons'
import PageHeader from '../components/PageHeader'
import { brand, services, shippingMethods } from '../data/site'

export const useTitle = (t: string) =>
  useEffect(() => {
    document.title = `${t} | ${brand.name}`
  }, [t])

export function About() {
  useTitle('About')
  return (
    <>
      <PageHeader eyebrow="About us" title="Delivery you can follow, every step of the way.">
        {brand.name} moves parcels, documents and freight across Europe and beyond, and keeps you informed from pickup to delivery.
      </PageHeader>

      <section className="bg-white px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="overflow-hidden rounded-3xl">
            <img src="/img/img-about-freight.jpg" alt="Shipments ready for transport" className="aspect-[4/3] w-full object-cover" />
          </div>
          <div>
            <span className="eyebrow">Who we are</span>
            <h2 className="mt-3 text-[30px] leading-tight font-extrabold md:text-[36px]">Simple shipping, clearly tracked.</h2>
            <p className="mt-4 text-[16px] leading-7">
              Sending something should not leave you guessing. Every {brand.name} shipment gets a tracking number, a shipping
              method and an estimated delivery date, and every step of its journey is recorded.
            </p>
            <p className="mt-4 text-[16px] leading-7">
              Whether it is a single envelope or a pallet of goods, you can look it up at any time on {brand.domain}.
            </p>
            <Link to="/contact" className="mt-7 inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 font-semibold text-white transition-colors hover:bg-navy-dark">
              Get in touch <Icon name="arrow" size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-paper px-5 py-20 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <span className="eyebrow">What you can expect</span>
          <h2 className="mt-3 max-w-[640px] text-[30px] leading-tight font-extrabold md:text-[36px]">The details that make shipping easier.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { icon: 'clock' as const, title: 'Updates you can follow', text: 'Status, current location and full history on one tracking page.' },
              { icon: 'calendar' as const, title: 'Clear delivery dates', text: 'An estimated delivery date for every shipment, kept up to date.' },
              { icon: 'mail' as const, title: 'One place for help', text: `A single support address, ${brand.email}, for every question.` },
            ].map((c) => (
              <div key={c.title} className="rounded-2xl bg-white p-7 ring-1 ring-line">
                <div className="grid size-12 place-items-center rounded-xl bg-alert text-blue"><Icon name={c.icon} size={24} /></div>
                <h3 className="mt-5 text-[19px] font-bold">{c.title}</h3>
                <p className="mt-2 text-[15px] leading-7">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function Services() {
  useTitle('Services')
  return (
    <>
      <PageHeader eyebrow="Services" title="Shipping options for every kind of delivery.">
        Parcels, documents and freight by road, air and sea, each with full tracking.
      </PageHeader>

      <section className="bg-white px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-[1200px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <div key={s.title} className="rounded-2xl border border-line p-7">
              <div className="grid size-12 place-items-center rounded-xl bg-alert text-blue"><Icon name={s.icon} size={24} /></div>
              <h3 className="mt-5 text-[19px] font-bold">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-7">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-paper px-5 py-20 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <span className="eyebrow">Shipping methods</span>
          <h2 className="mt-3 text-[30px] leading-tight font-extrabold md:text-[36px]">Standard, Express or Priority.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {shippingMethods.map((m) => (
              <div key={m.name} className="rounded-2xl bg-white p-7 ring-1 ring-line">
                <h3 className="text-[20px] font-extrabold">{m.name}</h3>
                <p className="mt-2 text-[15px] leading-7">{m.text}</p>
              </div>
            ))}
          </div>
          <Link to="/contact" className="mt-10 inline-flex items-center gap-2 rounded-full bg-blue px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-dark">
            Ask about a shipment <Icon name="arrow" size={18} />
          </Link>
        </div>
      </section>
    </>
  )
}

export function NotFound() {
  useTitle('Page not found')
  return (
    <section className="bg-paper px-5 py-28 text-center">
      <div className="font-display text-[80px] leading-none font-extrabold text-blue">404</div>
      <h1 className="mt-4 text-[30px] font-extrabold">Page not found</h1>
      <p className="mt-3 text-[16px]">The page you are looking for does not exist.</p>
      <Link to="/" className="mt-8 inline-flex rounded-full bg-navy px-6 py-3 font-semibold text-white hover:bg-navy-dark">Back to home</Link>
    </section>
  )
}
