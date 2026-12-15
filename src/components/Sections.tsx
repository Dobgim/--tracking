import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { brand } from '../data/site'
import { Icon } from './Icons'

/** Fades children in when they scroll into view (skipped for reduced motion). */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    el.classList.add('reveal-init')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.transitionDelay = `${delay}ms`
          el.classList.add('reveal-in')
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [delay])
  return <div ref={ref} className={className}>{children}</div>
}

export function SectionTitle({ eyebrow, title, text, center = false, light = false }: { eyebrow: string; title: string; text?: string; center?: boolean; light?: boolean }) {
  return (
    <Reveal className={`max-w-[680px] ${center ? 'mx-auto text-center' : ''}`}>
      <span className={`eyebrow ${light ? '!text-accent' : ''}`}>{eyebrow}</span>
      <h2 className={`mt-3 text-[32px] leading-tight font-extrabold md:text-[42px] ${light ? '!text-white' : ''}`}>{title}</h2>
      {text && <p className={`mt-4 text-[16.5px] leading-7 ${light ? 'text-white/75' : ''}`}>{text}</p>}
    </Reveal>
  )
}

/** Photo on one side, description on the other. `reverse` puts the photo on the right. */
export function Split({
  id, image, alt = '', eyebrow, title, text, points, cta, reverse = false, badge, children,
}: {
  id?: string
  image: string
  alt?: string
  eyebrow: string
  title: string
  text: ReactNode
  points?: string[]
  cta?: { label: string; to: string }
  reverse?: boolean
  badge?: { title: string; text: string }
  children?: ReactNode
}) {
  return (
    <div id={id} className="grid scroll-mt-28 items-center gap-10 md:grid-cols-2 md:gap-16">
      <Reveal className={`relative isolate ${reverse ? 'md:order-2' : ''}`}>
        <div className="overflow-hidden rounded-3xl shadow-[0_30px_60px_-30px_rgba(11,29,58,0.45)]">
          <img src={image} alt={alt} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]" />
        </div>
        <div className={`absolute -bottom-5 hidden size-28 rounded-3xl bg-accent/90 md:block ${reverse ? '-left-5' : '-right-5'} -z-10`} />
        {badge && (
          <div className={`absolute -bottom-6 max-w-[240px] rounded-2xl bg-white p-4 shadow-[0_20px_40px_-20px_rgba(11,29,58,0.5)] ring-1 ring-line ${reverse ? 'right-4 md:-right-6' : 'left-4 md:-left-6'}`}>
            <div className="text-[15px] font-bold text-ink">{badge.title}</div>
            <div className="mt-0.5 text-[13px]">{badge.text}</div>
          </div>
        )}
      </Reveal>
      <Reveal delay={120}>
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="mt-3 text-[30px] leading-tight font-extrabold md:text-[38px]">{title}</h2>
        <div className="mt-4 text-[16px] leading-7">{text}</div>
        {points && (
          <ul className="mt-6 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[15.5px] text-ink">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-blue/10 text-blue"><Icon name="check" size={14} /></span>
                {p}
              </li>
            ))}
          </ul>
        )}
        {children}
        {cta && (
          <Link to={cta.to} className="mt-8 inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 font-semibold text-white transition-colors hover:bg-navy-dark">
            {cta.label} <Icon name="arrow" size={18} />
          </Link>
        )}
      </Reveal>
    </div>
  )
}

/** Full-width call to action over a background photo. */
export function CtaBand({ image, title, text }: { image: string; title: string; text: string }) {
  return (
    <section className="relative overflow-hidden bg-navy">
      <img src={image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/85 to-blue/70" />
      <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-8 px-5 py-20 md:px-8 md:py-24">
        <Reveal className="max-w-[620px]">
          <h2 className="text-[30px] leading-tight font-extrabold !text-white md:text-[40px]">{title}</h2>
          <p className="mt-3 text-[17px] text-white/80">{text}</p>
        </Reveal>
        <Reveal delay={120} className="flex flex-wrap gap-3">
          <Link to="/track" className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 font-semibold text-navy transition-transform hover:scale-[1.02]">
            <Icon name="search" size={18} /> Track a parcel
          </Link>
          <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3.5 font-semibold text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/20">
            <Icon name="mail" size={18} /> Email us
          </a>
        </Reveal>
      </div>
    </section>
  )
}

/** Small photo-topped card used for services and industries. */
export function PhotoCard({ image, title, text, to, icon }: { image: string; title: string; text: string; to?: string; icon?: ReactNode }) {
  const body = (
    <>
      <div className="relative overflow-hidden">
        <img src={image} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/50 to-transparent" />
        {icon && <div className="absolute bottom-4 left-5 grid size-11 place-items-center rounded-xl bg-white text-blue shadow-lg">{icon}</div>}
      </div>
      <div className="p-6">
        <h3 className="text-[19px] font-bold">{title}</h3>
        <p className="mt-2 text-[15px] leading-7">{text}</p>
        {to && <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-blue">Learn more <Icon name="arrow" size={16} /></span>}
      </div>
    </>
  )
  const cls = 'group block h-full overflow-hidden rounded-2xl bg-white ring-1 ring-line transition-[box-shadow,transform] hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(11,29,58,0.4)]'
  return to ? <Link to={to} className={cls}>{body}</Link> : <div className={cls}>{body}</div>
}
