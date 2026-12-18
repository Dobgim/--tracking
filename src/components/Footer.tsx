import { Link } from 'react-router-dom'
import { brand, footerColumns, img } from '../data/site'
import { Icon, Logo } from './Icons'
import TrackForm from './TrackForm'

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy text-white/70">
      <img src={img.containers} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-[0.07]" />

      <div className="relative border-b border-white/10">
        <div className="mx-auto grid max-w-[1200px] items-center gap-6 px-5 py-10 md:grid-cols-[1fr_1.3fr] md:px-8">
          <div>
            <h3 className="text-[22px] font-extrabold !text-white">Where is my parcel?</h3>
            <p className="mt-1 text-[14.5px]">Enter your tracking number to see it on the live map.</p>
          </div>
          <TrackForm />
        </div>
      </div>

      <div className="relative mx-auto grid max-w-[1200px] gap-10 px-5 pt-14 pb-10 md:grid-cols-2 md:px-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.4fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-[300px] text-[14px] leading-6">{brand.tagline}</p>
        </div>

        {footerColumns.map((col) => (
          <div key={col.title}>
            <h3 className="mb-4 text-[13px] font-bold tracking-[0.12em] !text-white uppercase">{col.title}</h3>
            <ul className="space-y-2.5 text-[14px]">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="transition-colors hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="mb-4 text-[13px] font-bold tracking-[0.12em] !text-white uppercase">Contact</h3>
          <div className="flex flex-col gap-2.5">
            <a href={brand.phoneHref} className="inline-flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-4 py-3 text-[14px] font-semibold text-white ring-1 ring-white/10 transition-colors hover:bg-white/10">
              <Icon name="phone" size={18} className="text-accent" /> {brand.phone}
            </a>
            <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-4 py-3 text-[14px] font-semibold text-white ring-1 ring-white/10 transition-colors hover:bg-white/10">
              <Icon name="mail" size={18} className="text-accent" /> {brand.email}
            </a>
          </div>
          <p className="mt-3 text-[13px] leading-5">Include your tracking number and we will get back to you.</p>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-5 py-5 text-[13px] md:px-8">
          <span>© {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
          <span className="flex flex-wrap gap-x-5 gap-y-1">
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <Link to="/shipping-policy" className="hover:text-white">Shipping policy</Link>
            <span>{brand.domain}</span>
          </span>
        </div>
      </div>
    </footer>
  )
}
