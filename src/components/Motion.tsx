// Decorative motion: hero route with moving vehicles, a ticker, scroll progress and back-to-top.

import { useEffect, useRef, useState } from 'react'
import { Icon, type IconName } from './Icons'

const TRUCK = 'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14'
const PLANE = 'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z'
// container ship seen from the side: hull, stacked containers, bridge
const SHIP = 'M2 14h20l-2.5 5h-15zM5 14v-3h4v3M9 14v-5h4v5M13 14v-3h4v3M18 14V8h2v6'

const ROAD = 'M -40 178 C 220 128, 420 205, 640 160 S 1000 120, 1260 168'
const AIR = 'M 70 150 Q 600 -70 1130 140'
const SEA = 'M -60 196 C 300 186, 700 204, 1260 190'

/** A vehicle icon in a gold disc that travels along `path`, turning with it. */
function Mover({ path, d, dur, begin = '0s', size = 30, flip = 0 }: { path: string; d: string; dur: string; begin?: string; size?: number; flip?: number }) {
  const s = size / 24
  return (
    <g>
      <animateMotion dur={dur} begin={begin} repeatCount="indefinite" rotate="auto" path={path} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
      <circle r={size * 0.72} fill="#f2b705" opacity="0.25">
        <animate attributeName="r" values={`${size * 0.62};${size * 0.95};${size * 0.62}`} dur="2s" repeatCount="indefinite" />
      </circle>
      <circle r={size * 0.6} fill="#f2b705" stroke="#fff" strokeWidth="2.5" />
      <g transform={`rotate(${flip}) scale(${s}) translate(-12 -12)`}>
        <path d={d} fill="none" stroke="#0b1d3a" strokeWidth={2.4 / s} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  )
}

/** Animated network of routes for the bottom of the home hero. Purely decorative. */
export function HeroRoutes({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" className={`pointer-events-none ${className}`}>
      <defs>
        <linearGradient id="ep-road" x1="0" x2="1">
          <stop offset="0" stopColor="#f2b705" stopOpacity="0" />
          <stop offset="0.2" stopColor="#f2b705" stopOpacity="0.8" />
          <stop offset="0.8" stopColor="#f2b705" stopOpacity="0.8" />
          <stop offset="1" stopColor="#f2b705" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={AIR} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" className="route-flow" />
      <path d={SEA} fill="none" stroke="rgba(120,170,255,0.35)" strokeWidth="1.6" className="route-flow" style={{ animationDuration: '3s' }} />
      <path d={ROAD} fill="none" stroke="url(#ep-road)" strokeWidth="2.2" className="route-flow" />
      {[[70, 150], [1130, 140], [640, 160]].map(([x, y]) => (
        <g key={`${x}`}>
          <circle cx={x} cy={y} r="9" fill="#f2b705" className="ping-soft" />
          <circle cx={x} cy={y} r="5" fill="#f2b705" stroke="#fff" strokeWidth="2" />
        </g>
      ))}
      <Mover path={ROAD} d={TRUCK} dur="16s" />
      <Mover path={ROAD} d={TRUCK} dur="16s" begin="-8s" size={24} />
      <Mover path={AIR} d={PLANE} dur="11s" begin="-3s" flip={45} />
      <Mover path={SEA} d={SHIP} dur="26s" begin="-10s" size={24} />
    </svg>
  )
}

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
