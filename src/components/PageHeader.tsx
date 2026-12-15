import type { ReactNode } from 'react'

/** Top-of-page title block used by the inner pages. */
export default function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-navy">
      <div className="bg-grid absolute inset-0" />
      <div className="absolute -top-40 -right-24 size-[420px] rounded-full bg-blue/40 blur-3xl" />
      <div className="relative mx-auto max-w-[1200px] px-5 pt-16 pb-20 md:px-8 md:pt-20 md:pb-24">
        <span className="eyebrow !text-accent">{eyebrow}</span>
        <h1 className="mt-3 max-w-[760px] text-[36px] leading-[1.1] font-extrabold !text-white md:text-[52px]">{title}</h1>
        {children && <p className="mt-4 max-w-[620px] text-[17px] leading-7 text-white/75">{children}</p>}
      </div>
    </section>
  )
}
