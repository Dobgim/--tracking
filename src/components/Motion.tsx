// Decorative motion: a ticker, scroll progress and back-to-top.

import { useEffect, useRef, useState } from 'react'
import { Icon, type IconName } from './Icons'

/** Endless strip of services that scrolls sideways (pauses on hover). */
export function Ticker({ items }: { items: { icon: IconName; label: string }[] }) {
  const row = items.map((it, i) => (
    <span key={i} className="inline-flex items-center gap-3 px-8 font-display text-[22px] font-extrabold whitespace-nowrap text-navy md:text-[28px]">
      <span className="grid size-11 place-items-center rounded-full bg-accent/15 text-blue"><Icon name={it.icon} size={22} /></span>
      {it.label}
      <span className="ml-8 text-accent">✦</span>
    </span>
  ))
  return (
    <div className="marquee-wrap relative overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className="marquee">
        <div className="flex">{row}</div>
        <div className="flex" aria-hidden="true">{row}</div>
      </div>
    </div>
  )
}

/** Thin progress bar at the very top and a back-to-top button with a progress ring. */
export function ScrollExtras() {
  const bar = useRef<HTMLDivElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const [show, setShow] = useState(false)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const f = max > 0 ? Math.min(1, window.scrollY / max) : 0
      if (bar.current) bar.current.style.transform = `scaleX(${f})`
      if (ring.current) ring.current.style.strokeDashoffset = String(113 * (1 - f))
      setShow(window.scrollY > 700)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div ref={bar} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-gradient-to-r from-accent via-[#ffd24d] to-blue" />
      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed right-5 bottom-5 z-40 grid size-12 place-items-center rounded-full bg-navy text-white shadow-[0_14px_30px_-10px_rgba(11,29,58,0.7)] transition-all duration-500 hover:-translate-y-1 hover:bg-blue ${show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'}`}
      >
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2.5" />
          <circle ref={ring} cx="24" cy="24" r="18" fill="none" stroke="#f2b705" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="113" strokeDashoffset="113" />
        </svg>
        <Icon name="arrow" size={18} className="-rotate-90" />
      </button>
    </>
  )
}
