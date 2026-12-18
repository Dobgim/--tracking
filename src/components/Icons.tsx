import { useId } from 'react'
import type { SVGProps } from 'react'

// Simple line icons (24×24, stroke = currentColor).
const paths = {
  parcel: 'M21 8 12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8M7.5 5.5l9 5',
  plane: 'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z',
  ship: 'M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M19.4 18 21 12.5 12 9l-9 3.5L4.6 18M19 11V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v5M12 9V2',
  truck: 'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.6a1 1 0 0 0-.2-.6l-3.5-4.4A1 1 0 0 0 17.5 8H14M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6ZM14 2v6h6M16 13H8M16 17H8M10 9H8',
  pallet: 'M3 20h18M5 20v-2M12 20v-2M19 20v-2M3 18h18M6 15V6h12v9M6 10h12M10 6v4M14 6v4',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM22 6l-10 7L2 6',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'M20 6 9 17l-5-5',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'M18 6 6 18M6 6l12 12',
  route: 'M6 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 16h6.5a3.5 3.5 0 0 0 0-7H14',
  pin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 6v6l4 2',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
  user: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10ZM9 12l2 2 4-4',
  bolt: 'M13 2 3 14h9l-1 8 10-12h-9l1-8Z',
  copy: 'M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2ZM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
} as const

export type IconName = keyof typeof paths

export function Icon({ name, size = 20, ...p }: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <path d={paths[name]} />
    </svg>
  )
}

/** The EuroPostal mark: a location pin holding a parcel, circled by a gold delivery route. */
export function LogoMark({ size = 36 }: { size?: number }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f6bff" />
          <stop offset="0.55" stopColor="#1f4fd8" />
          <stop offset="1" stopColor="#0b1d3a" />
        </linearGradient>
        <linearGradient id={`${id}gold`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffd24d" />
          <stop offset="1" stopColor="#f2b705" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${id}bg)`} />
      <path d="M9.5 42.5 A22.5 7 0 0 1 54.5 42.5" fill="none" stroke="#f2b705" strokeOpacity="0.45" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M32 53.5c-1.3 0-2.3-.7-3-1.7C23.6 44.6 16 36.9 16 26.5 16 17.7 23.2 10.5 32 10.5s16 7.2 16 16c0 10.4-7.6 18.1-13 25.3-.7 1-1.7 1.7-3 1.7z" fill="#fff" />
      <path d="M32 17.6 40.2 21.9v9.4L32 35.6l-8.2-4.3v-9.4z" fill="#1f4fd8" />
      <path d="M23.8 21.9 32 26.2l8.2-4.3M32 26.2v9.4" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M27.9 19.75 36.1 24.05v3.6" fill="none" stroke="#f2b705" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 42.5 A22.5 7 0 0 0 49.5 47.4" fill="none" stroke={`url(#${id}gold)`} strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="52.6" cy="45.4" r="3.4" fill="#f2b705" stroke="#0b1d3a" strokeWidth="1.2" />
    </svg>
  )
}

export function Logo({ light = false, size = 36 }: { light?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className={`font-display text-[21px] font-extrabold tracking-[-0.02em] ${light ? 'text-white' : 'text-navy'}`}>
        Euro<span className={light ? 'text-accent' : 'text-blue'}>Postal</span>
      </span>
    </span>
  )
}
