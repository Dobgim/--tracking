import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons'
import TrackForm from '../components/TrackForm'
import { brand, faqs, features, hero, services, shippingMethods, steps } from '../data/site'

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 bg-white px-5 py-20 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-[1200px] gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
        <div>
          <span className="eyebrow">FAQ</span>
          <h2 className="mt-3 text-[32px] leading-tight font-extrabold md:text-[40px]">Questions, answered.</h2>
          <p className="mt-4 text-[16px] leading-7">
            Something else on your mind? Email{' '}
            <a href={`mailto:${brand.email}`} className="font-semibold text-blue hover:underline">{brand.email}</a>.
          </p>
        </div>
        <div className="divide-y divide-line rounded-2xl border border-line">
          {faqs.map((f) => (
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
      </div>
    </section>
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
        <img src={hero.image} alt="" className="absolute inset-0 size-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/40" />
        <div className="bg-grid absolute inset-0" />
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 px-5 pt-20 pb-24 md:px-8 lg:grid-cols-[1.25fr_1fr] lg:pt-28 lg:pb-32">
          <div className="animate-fade-up">
            <span className="eyebrow !text-accent">{hero.eyebrow}</span>
            <h1 className="mt-4 text-[40px] leading-[1.05] font-extrabold !text-white md:text-[60px]">{hero.title}</h1>
            <p className="mt-5 max-w-[560px] text-[17px] leading-7 text-white/75">{hero.text}</p>
            <div className="mt-8 max-w-[620px]">
              <TrackForm />
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-white/70">
              {['Real-time status', 'Full shipment history', 'Estimated delivery date'].map((t) => (
                <span key={t} className="inline-flex items-center gap-2">
                  <Icon name="check" size={16} className="text-accent" /> {t}
                </span>
              ))}
            </div>
          </div>

          {/* Illustrative status card */}
          <div className="relative hidden lg:block" aria-hidden="true">
            <div className="animate-float rounded-3xl bg-white p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">Tracking number</div>
                  <div className="font-display text-[18px] font-bold text-ink">EP-2026-AB12CD3</div>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-[12px] font-bold text-blue ring-1 ring-blue-200">In Transit</span>
              </div>
              <div className="mt-5 flex items-center justify-between text-[13px] font-semibold text-ink">
                <span>Berlin, DE</span>
                <span>Madrid, ES</span>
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

      {/* How tracking works */}
      <section className="bg-paper px-5 py-20 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="max-w-[640px]">
            <span className="eyebrow">How it works</span>
            <h2 className="mt-3 text-[32px] leading-tight font-extrabold md:text-[40px]">Track your shipment in three steps.</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="rounded-2xl bg-white p-7 ring-1 ring-line">
                <div className="grid size-11 place-items-center rounded-xl bg-blue font-display text-[18px] font-extrabold text-white">{i + 1}</div>
                <h3 className="mt-5 text-[19px] font-bold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-7">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="bg-white px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[640px]">
              <span className="eyebrow">What we deliver</span>
              <h2 className="mt-3 text-[32px] leading-tight font-extrabold md:text-[40px]">From a single envelope to a full pallet.</h2>
            </div>
            <Link to="/services" className="inline-flex items-center gap-2 font-semibold text-blue hover:underline">
              All services <Icon name="arrow" size={18} />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <div key={s.title} className="group rounded-2xl border border-line p-7 transition-[border-color,box-shadow,transform] hover:-translate-y-1 hover:border-blue/30 hover:shadow-[0_20px_40px_-24px_rgba(31,79,216,0.45)]">
                <div className="grid size-12 place-items-center rounded-xl bg-alert text-blue transition-colors group-hover:bg-blue group-hover:text-white">
                  <Icon name={s.icon} size={24} />
                </div>
                <h3 className="mt-5 text-[19px] font-bold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-7">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-paper px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-[1200px] space-y-16 md:space-y-24">
          {features.map((f, i) => (
            <div key={f.title} className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
              <div className={`overflow-hidden rounded-3xl ${i % 2 ? 'md:order-2' : ''}`}>
                <img src={f.image} alt={f.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              </div>
              <div>
                <span className="eyebrow">Tracking</span>
                <h2 className="mt-3 text-[30px] leading-tight font-extrabold md:text-[36px]">{f.title}</h2>
                <p className="mt-4 text-[16px] leading-7">{f.text}</p>
                <Link to="/track" className="mt-7 inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 font-semibold text-white transition-colors hover:bg-navy-dark">
                  Track a shipment <Icon name="arrow" size={18} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shipping methods */}
      <section className="bg-white px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-[1200px]">
          <div className="mx-auto max-w-[640px] text-center">
            <span className="eyebrow">Shipping methods</span>
            <h2 className="mt-3 text-[32px] leading-tight font-extrabold md:text-[40px]">Choose the speed that suits you.</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {shippingMethods.map((m, i) => (
              <div key={m.name} className={`rounded-2xl p-8 ${i === 2 ? 'bg-navy text-white/75' : 'bg-paper ring-1 ring-line'}`}>
                <Icon name={i === 0 ? 'truck' : i === 1 ? 'bolt' : 'shield'} size={26} className={i === 2 ? 'text-accent' : 'text-blue'} />
                <h3 className={`mt-5 text-[22px] font-extrabold ${i === 2 ? '!text-white' : ''}`}>{m.name}</h3>
                <p className="mt-2 text-[15px] leading-7">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Faq />

      {/* Contact CTA */}
      <section className="px-5 pb-20 md:px-8">
        <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-3xl bg-blue px-8 py-12 md:px-14 md:py-14">
          <div className="bg-grid absolute inset-0" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 className="text-[28px] leading-tight font-extrabold !text-white md:text-[34px]">Need help with a shipment?</h2>
              <p className="mt-2 text-[16px] text-white/80">Email us with your tracking number and we will look into it.</p>
            </div>
            <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 font-semibold text-blue transition-transform hover:scale-[1.02]">
              <Icon name="mail" size={18} /> {brand.email}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
