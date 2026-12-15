import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons'
import { CtaBand, PhotoCard, Reveal, SectionTitle, Split } from '../components/Sections'
import TrackForm from '../components/TrackForm'
import { brand, faqs, hero, img, industries, services, shippingMethods, steps, values } from '../data/site'

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {items.map((f) => (
        <details key={f.q} className="faq-item group px-6">
          <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 text-[16px] font-semibold text-ink">
            {f.q}
            <span className="faq-plus grid size-8 shrink-0 place-items-center rounded-full bg-paper text-blue transition-transform group-open:bg-blue group-open:text-white">
              <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M7 1v12M1 7h12" /></svg>
            </span>
          </summary>
          <p className="pb-5 text-[15px] leading-7">{f.a}</p>
        </details>
      ))}
    </div>
  )
}

export default function Home() {
  useEffect(() => {
    document.title = `${brand.name} | Track your parcel`
  }, [])

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy">
        <img src={hero.image} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/30" />
        <div className="bg-grid absolute inset-0 opacity-60" />
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 px-5 pt-20 pb-28 md:px-8 lg:grid-cols-[1.25fr_1fr] lg:pt-28 lg:pb-36">
          <div className="animate-fade-up">
            <span className="eyebrow !text-accent">{hero.eyebrow}</span>
            <h1 className="mt-4 text-[40px] leading-[1.05] font-extrabold !text-white md:text-[62px]">{hero.title}</h1>
            <p className="mt-5 max-w-[560px] text-[17px] leading-7 text-white/80">{hero.text}</p>
            <div className="mt-8 max-w-[620px]">
              <TrackForm />
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-white/75">
              {['Live map tracking', 'Full shipment history', 'Estimated delivery date'].map((t) => (
                <span key={t} className="inline-flex items-center gap-2">
                  <Icon name="check" size={16} className="text-accent" /> {t}
                </span>
              ))}
            </div>
          </div>

          {/* Illustrative status card */}
          <div className="relative hidden lg:block" aria-hidden="true">
            <div className="animate-float rounded-3xl bg-white/95 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">Tracking number</div>
                  <div className="font-display text-[18px] font-bold text-ink">EP-2026-AB12CD3</div>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-[12px] font-bold text-blue ring-1 ring-blue-200">In Transit</span>
              </div>
              <div className="mt-5 flex items-center justify-between text-[13px] font-semibold text-ink">
                <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-red-600" /> Berlin, DE</span>
                <span className="inline-flex items-center gap-1.5">Madrid, ES <span className="size-2.5 rounded-full bg-blue" /></span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-paper">
                <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-blue to-[#4f7cff]" />
              </div>
              <ol className="mt-6 space-y-4">
                {[
                  ['In Transit', 'Departed sorting centre, Lyon', true],
                  ['Processing', 'Arrived at sorting centre, Lyon', false],
                  ['Picked Up', 'Collected from sender, Berlin', false],
                ].map(([s, n, active]) => (
                  <li key={s as string} className="flex gap-3">
                    <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${active ? 'bg-blue ring-4 ring-blue/20' : 'bg-line'}`} />
                    <div>
                      <div className="text-[14px] font-semibold text-ink">{s}</div>
                      <div className="text-[13px] text-muted">{n}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Value strip overlapping the hero */}
      <section className="relative z-10 -mt-14 px-5 md:px-8">
        <div className="mx-auto grid max-w-[1200px] gap-px overflow-hidden rounded-3xl bg-line shadow-[0_30px_60px_-30px_rgba(11,29,58,0.35)] ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 80} className="h-full bg-white p-6">
              <div className="grid size-11 place-items-center rounded-xl bg-alert text-blue"><Icon name={v.icon} size={22} /></div>
              <h3 className="mt-4 text-[16.5px] font-bold">{v.title}</h3>
              <p className="mt-1.5 text-[14px] leading-6">{v.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* About split */}
      <section className="bg-white px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <Split
            image={img.vanTeam}
            alt="Couriers loading parcels into a delivery van"
            eyebrow="Why EuroPostal"
            title="Delivery you can follow, from the first scan to the doorstep."
            text={`${brand.name} carries parcels, documents and freight across Europe and beyond. Every shipment gets a tracking number, a shipping method and an estimated delivery date, and every step of its journey is recorded so you are never left guessing.`}
            points={['Live map with origin, destination and current location', 'Status updates at every scan and hand-over', 'One support email for every question']}
            cta={{ label: 'More about us', to: '/about' }}
            badge={{ title: 'Standard · Express · Priority', text: 'Choose the speed that suits your shipment.' }}
          />
        </div>
      </section>

      {/* Services */}
      <section className="bg-paper px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionTitle eyebrow="What we deliver" title="From a single envelope to a full pallet." text="Six services, one tracking page. Pick the option that fits what you are sending." />
            <Link to="/services" className="inline-flex items-center gap-2 font-semibold text-blue hover:underline">
              All services <Icon name="arrow" size={18} />
            </Link>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.id} delay={(i % 3) * 80}>
                <PhotoCard image={s.image} title={s.title} text={s.text} to={`/services#${s.id}`} icon={<Icon name={s.icon} size={22} />} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How tracking works, over a background photo */}
      <section className="relative overflow-hidden bg-navy px-5 py-24 md:px-8">
        <img src={img.trucks} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/80 to-navy" />
        <div className="relative mx-auto max-w-[1200px]">
          <SectionTitle light center eyebrow="How tracking works" title="Track your shipment in three steps." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 100} className="relative rounded-2xl bg-white/[0.06] p-8 ring-1 ring-white/10 backdrop-blur">
                <div className="font-display text-[56px] leading-none font-extrabold text-accent/90">0{i + 1}</div>
                <h3 className="mt-4 text-[20px] font-bold !text-white">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-7 text-white/70">{s.text}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 text-center">
            <Link to="/how-it-works" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-navy hover:bg-white/90">
              See the full journey <Icon name="arrow" size={18} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Live map split */}
      <section className="bg-white px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px] space-y-24">
          <Split
            reverse
            image={img.heroPort}
            alt="Container port seen from above"
            eyebrow="Live map"
            title="See where your parcel is, right now."
            text="The tracking page shows your shipment on a live map: a red marker where it started, a blue marker where it is going, and the package at its current location with its latest status. The page refreshes on its own, so updates appear without reloading."
            points={['Red marker: origin', 'Blue marker: destination', 'Package marker: current location and status']}
            cta={{ label: 'Track a shipment', to: '/track' }}
          />
          <Split
            image={img.pallets}
            alt="Warehouse with pallets and staff"
            eyebrow="Clear details"
            title="Everything about your shipment on one page."
            text="Shipment date, estimated delivery, shipping method, weight and number of parcels, plus the sender and recipient details and the complete history of every update."
            points={['Shipment and package details', 'Sender and recipient information', 'Full, time-stamped history']}
            cta={{ label: 'How it works', to: '/how-it-works' }}
          />
        </div>
      </section>

      {/* Shipping methods */}
      <section className="bg-paper px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <SectionTitle center eyebrow="Shipping methods" title="Choose the speed that suits you." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {shippingMethods.map((m, i) => (
              <Reveal key={m.name} delay={i * 80} className={`h-full rounded-2xl p-8 ${i === 2 ? 'bg-navy text-white/75' : 'bg-white ring-1 ring-line'}`}>
                <Icon name={i === 0 ? 'truck' : i === 1 ? 'bolt' : 'shield'} size={28} className={i === 2 ? 'text-accent' : 'text-blue'} />
                <h3 className={`mt-5 text-[22px] font-extrabold ${i === 2 ? '!text-white' : ''}`}>{m.name}</h3>
                <p className="mt-2 text-[15px] leading-7">{m.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Industries */}
      <section className="bg-white px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionTitle eyebrow="Who we serve" title="Built for businesses and people alike." />
            <Link to="/industries" className="inline-flex items-center gap-2 font-semibold text-blue hover:underline">
              All industries <Icon name="arrow" size={18} />
            </Link>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {industries.slice(0, 3).map((ind, i) => (
              <Reveal key={ind.title} delay={i * 80}>
                <PhotoCard image={ind.image} title={ind.title} text={ind.text} to="/industries" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 bg-paper px-5 py-24 md:px-8">
        <div className="mx-auto grid max-w-[1200px] gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div>
            <SectionTitle eyebrow="FAQ" title="Questions, answered." />
            <Reveal className="mt-6 overflow-hidden rounded-3xl">
              <img src={img.handshake} alt="Support team at work" loading="lazy" className="aspect-[4/3] w-full object-cover" />
            </Reveal>
            <p className="mt-6 text-[16px] leading-7">
              More answers on our <Link to="/faq" className="font-semibold text-blue hover:underline">FAQ page</Link>, or email{' '}
              <a href={`mailto:${brand.email}`} className="font-semibold text-blue hover:underline">{brand.email}</a>.
            </p>
          </div>
          <Reveal>
            <FaqList items={faqs} />
          </Reveal>
        </div>
      </section>

      <CtaBand image={img.containers} title="Need help with a shipment?" text="Track it on the live map, or email us with your tracking number and we will look into it." />
    </>
  )
}
