import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { mainNav } from '../data/site'
import { Icon, Logo } from './Icons'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow ${scrolled ? 'border-line shadow-[0_6px_24px_-12px_rgba(15,23,42,0.18)]' : 'border-transparent'}`}>
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-6 px-5 md:px-8">
        <Link to="/" aria-label="EuroPostal home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 nav:flex" aria-label="Main">
          {mainNav.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-[14.5px] font-semibold transition-colors ${isActive ? 'bg-paper text-blue' : 'text-ink/80 hover:bg-paper hover:text-ink'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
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
        <nav className="animate-fade-up border-t border-line bg-white px-5 pt-2 pb-5 nav:hidden" aria-label="Mobile">
          {mainNav.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `block rounded-xl px-4 py-3 text-[16px] font-semibold ${isActive ? 'bg-paper text-blue' : 'text-ink'}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
