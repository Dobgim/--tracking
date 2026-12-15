import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Top-of-page title block with a background photo, used by the inner pages. */
export default function PageHeader({ eyebrow, title, image, crumb, children }: { eyebrow: string; title: string; image: string; crumb?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-navy">
      <img src={image} alt="" className="ken-burns absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/45" />
      <div className="bg-grid absolute inset-0 opacity-60" />
      <div className="blob -top-20 right-[15%] size-72 bg-blue/40" />
      <div className="blob -bottom-28 right-[35%] size-64 bg-accent/20" style={{ animationDelay: '-5s' }} />
      <div className="stagger relative mx-auto max-w-[1200px] px-5 pt-16 pb-20 md:px-8 md:pt-24 md:pb-28">
        <nav aria-label="Breadcrumb" className="mb-5 text-[13px] text-white/60">
          <Link to="/" className="hover:text-white">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-white/90">{crumb ?? eyebrow}</span>
        </nav>
        <span className="eyebrow !text-accent">{eyebrow}</span>
        <h1 className="mt-3 max-w-[760px] text-[36px] leading-[1.1] font-extrabold !text-white md:text-[54px]">{title}</h1>
        {children && <p className="mt-4 max-w-[620px] text-[17px] leading-7 text-white/80">{children}</p>}
      </div>
    </section>
  )
}
