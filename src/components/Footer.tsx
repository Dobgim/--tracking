import { Link } from 'react-router-dom'
import { brand, footerColumns } from '../data/site'
import { Icon, Logo } from './Icons'

export default function Footer() {
  return (
    <footer className="bg-navy text-white/70">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 pt-16 pb-10 md:grid-cols-[1.6fr_1fr_1fr_1.4fr] md:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-[320px] text-[14px] leading-6">{brand.tagline}</p>
        </div>

        {footerColumns.map((col) => (
          <div key={col.title}>
            <h3 className="mb-4 text-[13px] font-bold tracking-[0.12em] text-white uppercase">{col.title}</h3>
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
          <h3 className="mb-4 text-[13px] font-bold tracking-[0.12em] text-white uppercase">Contact</h3>
          <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-4 py-3 text-[14px] font-semibold text-white ring-1 ring-white/10 transition-colors hover:bg-white/10">
            <Icon name="mail" size={18} className="text-accent" /> {brand.email}
          </a>
          <p className="mt-3 text-[13px] leading-5">Include your tracking number and we will get back to you.</p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-5 py-5 text-[13px] md:px-8">
          <span>© {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
          <span>{brand.domain}</span>
        </div>
      </div>
    </footer>
  )
}
