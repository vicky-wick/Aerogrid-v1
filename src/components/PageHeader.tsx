import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

const EASE = [0.16, 1, 0.3, 1] as const

/** Consistent intro block at the top of every inner page. */
export function PageHeader({ eyebrow, title, text, image }: { eyebrow: string; title: ReactNode; text?: ReactNode; image?: string }) {
  const blur = { initial: { opacity: 0, y: 20, filter: 'blur(12px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' } }
  return (
    <section className="p-2 md:p-3">
      <div className="relative isolate overflow-hidden rounded-[22px] bg-sky md:rounded-[28px]">
        <img src={image ?? '/images/sky-deep.jpg'} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ animation: 'kenburns 10s cubic-bezier(.16,1,.3,1) both' }} />
        <div className={`absolute inset-0 ${image ? 'bg-gradient-to-b from-[#06224d]/80 via-[#0a3b80]/55 to-[#0a3b80]/30' : 'bg-gradient-to-b from-[#0a5bd1]/60 to-[#2b8cf0]/10'}`} />
        <div className="pointer-events-none absolute inset-y-[-20%] left-0 w-[30%] bg-gradient-to-r from-transparent via-white/20 to-transparent" style={{ animation: 'sweep 10s ease-in-out 1.5s infinite' }} />
        <div className="relative px-5 pb-20 pt-40 text-center text-white md:pb-28 md:pt-48">
          <motion.div {...blur} transition={{ duration: 1, ease: EASE }} className="eyebrow !text-white/80">{eyebrow}</motion.div>
          <motion.h1 {...blur} transition={{ duration: 1.1, delay: 0.08, ease: EASE }} className="h-hero mx-auto mt-4 max-w-4xl [&_.brand-text]:!text-white/60">
            {title}
          </motion.h1>
          {text && (
            <motion.div {...blur} transition={{ duration: 1.1, delay: 0.16, ease: EASE }} className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">
              {text}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}

export function CTA({ title = 'Let’s build the infrastructure for the next era of flight.', text = 'Fleet operators, infrastructure owners, defence agencies and technology partners — talk to us.' }: { title?: string; text?: string; soft?: boolean }) {
  return (
    <section className="p-2 md:p-3">
      <div className="relative isolate overflow-hidden rounded-[22px] bg-[#0b0d12] md:rounded-[28px]">
        <img src="/images/sky-hero.jpg" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d12] via-[#0b0d12]/60 to-transparent" />
        <div className="relative flex flex-col items-center px-6 py-24 text-center text-white md:py-32">
          <span className="eyebrow !text-lime">Get in touch</span>
          <h2 className="mt-5 max-w-3xl font-display text-[clamp(2rem,1rem+3vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.04em]">{title}</h2>
          <p className="mt-5 max-w-xl text-white/75">{text}</p>
          <Link to="/contact" className="btn-lime mt-9">Contact AeroGrid <span className="dot"><ArrowUpRight size={15} /></span></Link>
        </div>
      </div>
    </section>
  )
}
