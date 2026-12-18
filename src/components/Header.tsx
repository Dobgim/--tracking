import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { brand, mainNav, type NavItem } from '../data/site'
import { Icon, Logo } from './Icons'
import TranslateWidget from './TranslateWidget'

function TopBar() {
  return (
    <div className="bg-navy text-[13px] text-white/75">
      <div className="mx-auto flex min-h-10 max-w-[1200px] flex-wrap items-center justify-between gap-2 px-5 py-1.5 md:px-8 md:py-0">
        <span className="hidden items-center gap-2 md:inline-flex"><Icon name="parcel" size={15} className="text-accent" /> Parcels and freight across Europe and beyond</span>
        <div className="flex w-full items-center justify-between gap-4 md:w-auto md:justify-end md:gap-5">
          <Link to="/faq" className="hidden hover:text-white md:inline">Help &amp; FAQ</Link>
          <Link to="/shipping-policy" className="hidden hover:text-white md:inline">Shipping policy</Link>
          <a href={brand.phoneHref} className="hidden items-center gap-1.5 font-semibold text-white hover:text-accent sm:inline-flex">
            <Icon name="phone" size={14} className="text-accent" /> {brand.phone}
          </a>
          <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2 font-semibold text-white hover:text-accent">
            <Icon name="mail" size={15} className="text-accent" /> {brand.email}
          </a>
          <TranslateWidget />
        </div>
      </div>
    </div>
  )
}

const isActive = (item: NavItem, pathname: string) =>
  item.to === '/' ? pathname === '/' : pathname === item.to || !!item.children?.some((c) => c.to.split('#')[0] === pathname)

function Dropdown({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <div className="group relative">
      <Link
        to={item.to}
        className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14.5px] font-semibold transition-colors ${active ? 'bg-paper text-blue' : 'text-ink/80 hover:bg-paper hover:text-ink'}`}
        aria-haspopup="true"
      >
        {item.label}
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="transition-transform group-hover:rotate-180 group-focus-within:rotate-180"><path d="m3 4.5 3 3 3-3" /></svg>
      </Link>
      <div className="invisible absolute top-full left-1/2 z-50 w-[300px] -translate-x-1/2 pt-3 opacity-0 transition-[opacity,visibility] duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="rounded-2xl bg-white p-2 shadow-[0_24px_60px_-20px_rgba(11,29,58,0.35)] ring-1 ring-line">
          {item.children!.map((c) => (
            <Link key={c.to + c.label} to={c.to} className="block rounded-xl px-4 py-2.5 transition-colors hover:bg-paper">
              <div className="text-[14.5px] font-semibold text-ink">{c.label}</div>
              {c.text && <div className="text-[13px] text-muted">{c.text}</div>}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname, hash } = useLocation()

  useEffect(() => setOpen(false), [pathname, hash])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <TopBar />
      <header className={`sticky top-0 z-40 border-b transition-shadow ${scrolled ? 'border-line shadow-[0_6px_24px_-12px_rgba(15,23,42,0.18)]' : 'border-transparent'}`}>
        {/* Frosted background on its own layer: a backdrop-filter on the header itself would also
            blur and dim the dropdown menus, which hang outside it. */}
        <div className="absolute inset-0 -z-10 bg-white/90 backdrop-blur-md" aria-hidden="true" />
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8">
          <Link to="/" aria-label="EuroPostal home" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-0.5 nav:flex" aria-label="Main">
            {mainNav.filter((l) => l.label !== 'Contact').map((l) =>
              l.children ? (
                <Dropdown key={l.label} item={l} active={isActive(l, pathname)} />
              ) : (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  className={({ isActive: a }) => `rounded-full px-3.5 py-2 text-[14.5px] font-semibold transition-colors ${a ? 'bg-paper text-blue' : 'text-ink/80 hover:bg-paper hover:text-ink'}`}
                >
                  {l.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/contact" className="hidden rounded-full px-4 py-2.5 text-[14px] font-semibold text-ink ring-1 ring-line transition-colors hover:bg-paper xl:inline-flex">
              Contact
            </Link>
            <Link
              to="/track"
              className="hidden items-center gap-2 rounded-full bg-blue px-5 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(31,79,216,0.7)] transition-colors hover:bg-blue-dark sm:inline-flex"
            >
              <Icon name="search" size={16} /> Track a parcel
            </Link>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full text-ink hover:bg-paper nav:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <Icon name={open ? 'close' : 'menu'} size={22} />
            </button>
          </div>
        </div>

        {open && (
          <nav className="max-h-[calc(100vh-72px)] animate-fade-up overflow-y-auto border-t border-line bg-white px-5 pt-2 pb-6 nav:hidden" aria-label="Mobile">
            {mainNav.map((l) => (
              <div key={l.label}>
                <NavLink
                  to={l.to}
                  end={l.to === '/'}
                  className={({ isActive: a }) => `block rounded-xl px-4 py-3 text-[16px] font-semibold ${a && !l.children ? 'bg-paper text-blue' : 'text-ink'}`}
                >
                  {l.label}
                </NavLink>
                {l.children && (
                  <div className="mb-2 ml-4 border-l border-line pl-2">
                    {l.children.filter((c) => c.to !== l.to).map((c) => (
                      <Link key={c.to + c.label} to={c.to} className="block rounded-lg px-3 py-2 text-[14.5px] text-body hover:bg-paper">{c.label}</Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <a href={brand.phoneHref} className="mt-3 flex items-center gap-2 rounded-xl bg-paper px-4 py-3 text-[14.5px] font-semibold text-blue">
              <Icon name="phone" size={17} /> {brand.phone}
            </a>
            <a href={`mailto:${brand.email}`} className="mt-2 flex items-center gap-2 rounded-xl bg-paper px-4 py-3 text-[14.5px] font-semibold text-blue">
              <Icon name="mail" size={17} /> {brand.email}
            </a>
          </nav>
        )}
      </header>
    </>
  )
}
