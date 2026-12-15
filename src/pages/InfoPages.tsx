import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons'
import PageHeader from '../components/PageHeader'
import { CtaBand, PhotoCard, Reveal, SectionTitle, Split } from '../components/Sections'
import { useTitle } from '../lib/useTitle'
import { brand, faqGroups, img, industries, journey, services, shippingMethods, values } from '../data/site'
import { FaqList } from './Home'

export function About() {
  useTitle('About')
  return (
    <>
      <PageHeader image={img.warehouseTeam} eyebrow="About us" title="Delivery you can follow, every step of the way.">
        {brand.name} moves parcels, documents and freight across Europe and beyond, and keeps you informed from pickup to delivery.
      </PageHeader>

      <section className="bg-white px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px] space-y-24">
          <Split
            image={img.freight}
            alt="Shipments ready for transport"
            eyebrow="Who we are"
            title="Simple shipping, clearly tracked."
            text={`Sending something should not leave you guessing. Every ${brand.name} shipment gets a tracking number, a shipping method and an estimated delivery date, and every step of its journey is recorded. Whether it is a single envelope or a pallet of goods, you can look it up at any time on ${brand.domain}.`}
            points={['Parcels, documents, pallets and freight', 'Road, air and ocean transport', 'Tracking on a live map']}
            badge={{ title: 'One tracking page', text: 'Status, map, details and history together.' }}
          />
          <Split
            reverse
            image={img.handshake}
            alt="Team meeting"
            eyebrow="How we work"
            title="Clear information and careful handling."
            text="We believe good delivery comes down to two things: handling every shipment with care, and telling you honestly where it is. That is why each scan and hand-over is added to your shipment history as it happens."
            points={['Updates recorded at every step', 'Honest, up-to-date delivery estimates', 'Help by email whenever you need it']}
            cta={{ label: 'Get in touch', to: '/contact' }}
          />
        </div>
      </section>

      <section className="relative overflow-hidden bg-navy px-5 py-24 md:px-8">
        <img src={img.containers} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/70 to-navy" />
        <div className="relative mx-auto max-w-[1200px]">
          <SectionTitle light eyebrow="What you can expect" title="The details that make shipping easier." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((c, i) => (
              <Reveal key={c.title} delay={i * 80} className="h-full rounded-2xl bg-white/[0.06] p-7 ring-1 ring-white/10 backdrop-blur">
                <div className="grid size-12 place-items-center rounded-xl bg-accent text-navy"><Icon name={c.icon} size={24} /></div>
                <h3 className="mt-5 text-[18px] font-bold !text-white">{c.title}</h3>
                <p className="mt-2 text-[14.5px] leading-6 text-white/70">{c.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <Split
            image={img.forklift}
            alt="Forklift moving a pallet in a warehouse"
            eyebrow="Our network"
            title="Connected by road, air and sea."
            text="Our shipments travel between sorting centres, airports and ports across Europe and on to international destinations, with every hand-over recorded in the tracking history."
            points={['Sorting centres for parcels and pallets', 'Air and ocean freight for long distances', 'Last-mile delivery to the door']}
            cta={{ label: 'Explore our services', to: '/services' }}
          />
        </div>
      </section>

      <CtaBand image={img.trucks} title="Ready to send or track a shipment?" text="Follow any EuroPostal shipment on the live map, or email our team with your questions." />
    </>
  )
}

export function Services() {
  useTitle('Services')
  return (
    <>
      <PageHeader image={img.sea} eyebrow="Services" title="Shipping options for every kind of delivery.">
        Parcels, documents and freight by road, air and sea, each with full tracking and a live map.
      </PageHeader>

      {/* Quick jump */}
      <section className="sticky top-[72px] z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] gap-2 overflow-x-auto px-5 py-3 md:px-8">
          {services.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-paper px-4 py-2 text-[14px] font-semibold text-ink transition-colors hover:bg-blue hover:text-white">
              <Icon name={s.icon} size={16} /> {s.title}
            </a>
          ))}
        </div>
      </section>

      <section className="bg-white px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px] space-y-28">
          {services.map((s, i) => (
            <Split
              key={s.id}
              id={s.id}
              reverse={i % 2 === 1}
              image={s.image}
              alt={s.title}
              eyebrow={`Service 0${i + 1}`}
              title={s.title}
              text={s.long}
              points={s.points}
              cta={{ label: 'Ask about this service', to: '/contact' }}
            />
          ))}
        </div>
      </section>

      <section className="bg-paper px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <SectionTitle center eyebrow="Shipping methods" title="Standard, Express or Priority." text="Every service is available at the speed that suits your shipment." />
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

      <CtaBand image={img.air} title="Not sure which service you need?" text="Email us what you are sending and where, and we will point you to the right option." />
    </>
  )
}

export function HowItWorks() {
  useTitle('How It Works')
  return (
    <>
      <PageHeader image={img.pallets} eyebrow="How it works" title="The journey of your shipment, step by step.">
        From booking to the doorstep, here is what happens to your parcel and what you will see on the tracking page.
      </PageHeader>

      <section className="bg-white px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="relative space-y-24">
            {journey.map((j, i) => (
              <Split
                key={j.title}
                reverse={i % 2 === 1}
                image={j.image}
                alt={j.title}
                eyebrow={`Step ${i + 1} of ${journey.length}`}
                title={j.title}
                text={j.text}
                points={j.points}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-navy px-5 py-24 md:px-8">
        <img src={img.packing} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy to-navy/70" />
        <div className="relative mx-auto max-w-[1200px]">
          <SectionTitle light eyebrow="Packing tips" title="Pack it right, deliver it safely." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Use a strong box', 'A sturdy box in good condition, the right size for the contents.'],
              ['Cushion the contents', 'Fill empty space so nothing moves when the box is handled.'],
              ['Seal it well', 'Use strong packing tape across all seams and edges.'],
              ['Label clearly', 'Write the full delivery address and the recipient’s name.'],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 80} className="h-full rounded-2xl bg-white/[0.06] p-7 ring-1 ring-white/10 backdrop-blur">
                <div className="font-display text-[40px] leading-none font-extrabold text-accent">0{i + 1}</div>
                <h3 className="mt-4 text-[18px] font-bold !text-white">{t}</h3>
                <p className="mt-2 text-[14.5px] leading-6 text-white/70">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand image={img.van} title="Already sent something?" text="Enter your tracking number to follow it on the live map." />
    </>
  )
}

export function Industries() {
  useTitle('Industries')
  return (
    <>
      <PageHeader image={img.shopping} eyebrow="Industries" title="Shipping that fits the way you work.">
        From online shops to legal documents and personal parcels, every shipment gets the same clear tracking.
      </PageHeader>

      <section className="bg-white px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px] space-y-28">
          {industries.map((ind, i) => (
            <Split key={ind.title} reverse={i % 2 === 1} image={ind.image} alt={ind.title} eyebrow="Industry" title={ind.title} text={ind.text} points={ind.points} cta={{ label: 'Talk to us', to: '/contact' }} />
          ))}
        </div>
      </section>

      <section className="bg-paper px-5 py-24 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <SectionTitle center eyebrow="Services" title="The services behind it." />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.id} delay={(i % 3) * 80}>
                <PhotoCard image={s.image} title={s.title} text={s.text} to={`/services#${s.id}`} icon={<Icon name={s.icon} size={22} />} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand image={img.warehouseTeam} title="Shipping regularly?" text="Email us about your shipments and we will help you choose the right services." />
    </>
  )
}

export function FaqPage() {
  useTitle('FAQ')
  return (
    <>
      <PageHeader image={img.handshake} eyebrow="FAQ" title="Frequently asked questions.">
        Answers about tracking, delivery and shipping with {brand.name}.
      </PageHeader>

      <section className="bg-paper px-5 py-24 md:px-8">
        <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[1fr_2fr]">
          <aside className="h-fit space-y-5 lg:sticky lg:top-28">
            <Reveal className="overflow-hidden rounded-3xl">
              <img src={img.scooter} alt="Courier on a scooter" className="aspect-[4/3] w-full object-cover" />
            </Reveal>
            <div className="rounded-2xl bg-navy p-6 text-white/75">
              <h3 className="text-[18px] font-bold !text-white">Still have a question?</h3>
              <p className="mt-2 text-[14.5px]">Email us with your tracking number and we will reply as soon as we can.</p>
              <a href={`mailto:${brand.email}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[14px] font-semibold text-blue">
                <Icon name="mail" size={16} /> {brand.email}
              </a>
            </div>
          </aside>
          <div className="space-y-12">
            {faqGroups.map((g) => (
              <Reveal key={g.title}>
                <h2 className="mb-5 text-[24px] font-extrabold">{g.title}</h2>
                <FaqList items={g.items} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function NotFound() {
  useTitle('Page not found')
  return (
    <section className="relative overflow-hidden bg-navy px-5 py-32 text-center">
      <img src={img.containers} alt="" className="absolute inset-0 size-full object-cover opacity-20" />
      <div className="relative">
        <div className="font-display text-[96px] leading-none font-extrabold text-accent">404</div>
        <h1 className="mt-4 text-[32px] font-extrabold !text-white">Page not found</h1>
        <p className="mt-3 text-[16px] text-white/75">The page you are looking for does not exist.</p>
        <Link to="/" className="mt-8 inline-flex rounded-full bg-white px-6 py-3 font-semibold text-navy hover:bg-white/90">Back to home</Link>
      </div>
    </section>
  )
}
