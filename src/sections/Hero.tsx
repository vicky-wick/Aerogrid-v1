import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BatteryCharging, Plus, Zap } from 'lucide-react'
import { useInView } from '../components/ui'
import { gsap, ScrollTrigger } from '../lib/smooth'
import { useAppReady } from '../lib/ready'
import { heroScroll } from '../scene/HeroDrone'

const HeroDrone = lazy(() => import('../scene/HeroDrone'))
const EASE = [0.16, 1, 0.3, 1] as const
const D = 0.35 // seconds after the loader curtains open

/** words blur + rise in, one after another */
function Words({ text, delay, go, className = '' }: { text: string; delay: number; go: boolean; className?: string }) {
  return (
    <span className={className}>
      {text.split(' ').map((w, i) => (
        <motion.span
          key={i}
          className="inline-block whitespace-pre"
          initial={{ opacity: 0, y: '0.45em', filter: 'blur(14px)' }}
          animate={go ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
          transition={{ duration: 1.1, delay: delay + i * 0.07, ease: EASE }}
        >
          {w + ' '}
        </motion.span>
      ))}
    </span>
  )
}

const fade = (go: boolean, d: number) => ({
  initial: { opacity: 0, y: 16, filter: 'blur(8px)' },
  animate: go ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined,
  transition: { duration: 1, delay: D + d, ease: EASE },
})

/* floating cards on a curved arc — screens hanging in the sky, like the reference */
const CARDS: { w: number; node: JSX.Element }[] = [
  { w: 110, node: <img src="/images/agriculture.jpg" alt="" className="h-full w-full object-cover" /> },
  {
    w: 140,
    node: (
      <div className="flex h-full flex-col bg-white p-3 text-left">
        <div className="text-[10px] font-medium text-muted">Station 03</div>
        <div className="mt-1 text-[19px] font-semibold tracking-tight text-fg">92%</div>
        <div className="mt-auto flex h-12 items-end gap-1">
          {[30, 45, 40, 60, 72, 85, 92].map((h, i) => <span key={i} className="flex-1 rounded-sm bg-sky/80" style={{ height: `${h}%` }} />)}
        </div>
      </div>
    ),
  },
  { w: 132, node: <img src="/images/drone-forest.jpg" alt="" className="h-full w-full object-cover" /> },
  {
    w: 168,
    node: (
      <div className="flex h-full flex-col bg-white p-3.5 text-left">
        <div className="text-[11px] font-medium leading-tight text-fg">Range in a<br />multi-hop network</div>
        <svg viewBox="0 0 100 40" className="mt-auto h-14 w-full">
          <path d="M0 36 L15 30 L30 32 L45 22 L60 24 L75 12 L100 4 L100 40 L0 40Z" fill="rgba(43,140,240,.18)" />
          <path d="M0 36 L15 30 L30 32 L45 22 L60 24 L75 12 L100 4" fill="none" stroke="#2b8cf0" strokeWidth="1.5" />
        </svg>
      </div>
    ),
  },
  {
    w: 172,
    node: (
      <div className="flex h-full flex-col justify-between bg-[#0b0d12] p-3.5 text-left text-white">
        <div className="flex items-center gap-1.5 text-[11px] text-white/60"><Zap size={12} className="text-lime" /> AeroGrid</div>
        <div className="text-[13px] leading-snug">Docking, <span className="text-white/50">charging and</span> networks <span className="text-white/50">in one station.</span></div>
      </div>
    ),
  },
  {
    w: 148,
    node: (
      <div className="flex h-full flex-col items-center justify-center bg-sky/75 text-white backdrop-blur">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-white/25"><Plus size={17} /></span>
        <div className="mt-2 text-[13px] font-medium">Auto-docking</div>
        <div className="text-[10px] text-white/75">Precision landing</div>
      </div>
    ),
  },
  { w: 132, node: <img src="/images/defence-soldier.jpg" alt="" className="h-full w-full object-cover" /> },
  {
    w: 140,
    node: (
      <div className="flex h-full flex-col bg-white p-3 text-left">
        <div className="flex items-center gap-1 text-[10px] text-muted"><BatteryCharging size={12} className="text-green" /> Charging</div>
        <div className="mt-1 text-[19px] font-semibold tracking-tight text-fg">24/7</div>
        <div className="mt-auto text-[10px] leading-tight text-muted">Autonomous operation, no crew on site</div>
      </div>
    ),
  },
  { w: 110, node: <img src="/images/infrastructure.jpg" alt="" className="h-full w-full object-cover" /> },
]
const CARD_H = 150
const GAP = 12

/** Lays the cards out at natural size, then scales the whole arc to fit the hero's width and height — never cropped. */
function CardArc({ go, box, above }: { go: boolean; box: React.RefObject<HTMLDivElement>; above: React.RefObject<HTMLDivElement> }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ n: CARDS.length, s: 1 })

  useEffect(() => {
    const measure = () => {
      const W = wrap.current?.clientWidth ?? window.innerWidth
      const n = W < 430 ? 3 : W < 640 ? 5 : W < 900 ? 7 : CARDS.length
      const start = (CARDS.length - n) / 2
      const natural = CARDS.slice(start, start + n).reduce((t, c) => t + c.w + GAP, 0)
      const drop = ((n - 1) / 2) ** 2 * 2.2 // outer cards sit lower on the curve
      // vertical room between the buttons and the bottom of the sky box (minus the caption line)
      // aim to fit within the first screen; on short screens keep cards readable and let the box grow instead
      const topR = above.current?.getBoundingClientRect()
      const btnBottom = topR ? topR.bottom + window.scrollY : window.innerHeight * 0.7
      const room = window.innerHeight - 24 - btnBottom - 24 - 48
      const s = Math.min(1, (W - 8) / natural, Math.max(0.72, room / (CARD_H + 24 + drop)))
      setFit({ n, s })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (wrap.current) ro.observe(wrap.current)
    if (box.current) ro.observe(box.current)
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [box, above])

  const start = (CARDS.length - fit.n) / 2
  const shown = CARDS.slice(start, start + fit.n)
  const mid = (fit.n - 1) / 2

  return (
    <div ref={wrap} className="pointer-events-none relative w-full" style={{ height: (CARD_H + 24 + ((fit.n - 1) / 2) ** 2 * 2.2) * fit.s }}>
      <div
        className="absolute left-1/2 top-0 flex items-center"
        style={{ height: CARD_H + 24, transform: `translateX(-50%) scale(${fit.s})`, transformOrigin: 'top center', perspective: '1000px' }}
      >
        {shown.map((c, i) => {
          const o = i - mid
          const a = Math.abs(o)
          const rot = -o * 12
          const h = CARD_H - a * 11
          return (
            <motion.div
              key={start + i}
              className="shrink-0"
              style={{ marginInline: GAP / 2, transformStyle: 'preserve-3d' }}
              initial={{ opacity: 0, y: 70, rotateY: rot * 2, filter: 'blur(10px)' }}
              animate={go ? { opacity: 1, y: a * a * 2.2, rotateY: rot, filter: 'blur(0px)' } : undefined}
              transition={{ duration: 1.4, delay: D + 0.9 + a * 0.09, ease: EASE }}
            >
              <div
                className="overflow-hidden rounded-[16px] bg-white shadow-[0_24px_50px_-22px_rgba(10,40,90,.6)] ring-1 ring-white/60"
                style={{ width: c.w * (1 - a * 0.04), height: h, animation: `floaty ${5 + (i % 3)}s ease-in-out ${i * 0.4}s infinite` }}
              >
                {c.node}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default function Hero() {
  const go = useAppReady()
  const { ref, visible } = useInView<HTMLDivElement>('0px')
  const bg = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const ctas = useRef<HTMLDivElement>(null)

  // scroll: sky pushes in, text lifts away, drone climbs out of frame
  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: ref.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (st) => {
          heroScroll.p = st.progress
          if (bg.current) gsap.set(bg.current, { yPercent: st.progress * 18, scale: 1 + st.progress * 0.12 })
          if (content.current) gsap.set(content.current, { y: st.progress * -120, opacity: 1 - st.progress * 1.6, filter: `blur(${st.progress * 10}px)` })
        },
      })
    })
    return () => { ctx.revert(); heroScroll.p = 0 }
  }, [ref])

  return (
    <section className="p-2 md:p-3">
      <div ref={ref} className="relative isolate flex min-h-[max(680px,calc(100svh-16px))] flex-col overflow-hidden rounded-[22px] bg-sky md:min-h-[max(720px,calc(100svh-24px))] md:rounded-[28px]">
        {/* sky photograph, slow cinematic push-in once the curtains open */}
        <div ref={bg} className="absolute inset-0 will-change-transform">
          <img
            src="/images/sky-hero.jpg"
            alt=""
            className="h-full w-full object-cover object-bottom"
            style={{ animation: go ? 'kenburns 9s cubic-bezier(.16,1,.3,1) both' : undefined, transform: go ? undefined : 'scale(1.18) translate3d(0,2%,0)' }}
          />
        </div>
        {/* colour grade + vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a5bd1]/75 via-[#2b8cf0]/25 to-transparent" />
        <div className="absolute inset-0 shadow-[inset_0_0_180px_40px_rgba(6,40,100,.35)]" />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(60% 22% at 50% 40%, rgba(8,58,140,.28), transparent 75%)' }} />
        {/* drifting mist */}
        <div className="pointer-events-none absolute inset-x-[-20%] bottom-[8%] h-[40%] opacity-70 blur-2xl" style={{ animation: 'drift 26s ease-in-out infinite alternate', background: 'radial-gradient(40% 50% at 30% 60%, rgba(255,255,255,.75), transparent 70%), radial-gradient(35% 45% at 75% 55%, rgba(255,255,255,.6), transparent 70%)' }} />
        {/* sun flare + light sweep */}
        <div className="pointer-events-none absolute -right-[10%] -top-[20%] h-[60%] w-[50%] rounded-full bg-white/25 blur-[100px]" />
        <div className="pointer-events-none absolute inset-y-[-20%] left-0 w-[30%] bg-gradient-to-r from-transparent via-white/25 to-transparent" style={{ animation: 'sweep 9s ease-in-out 2.5s infinite' }} />

        {/* the drone, flying in and hovering above the headline */}
        <div className="absolute inset-0 z-10">
          <Suspense fallback={null}>
            <HeroDrone active={visible} />
          </Suspense>
        </div>

        {/* centred copy */}
        <div ref={content} className="relative z-20 flex flex-1 flex-col items-center px-4 pt-[clamp(215px,31svh,320px)] text-center text-white md:px-5 md:pt-[clamp(262px,34svh,350px)]">
          <motion.div {...fade(go, 0)} className="eyebrow !text-white/90">Autonomous drone charging</motion.div>
          <h1 className="h-hero mt-4 max-w-4xl max-sm:!text-[2.6rem] max-sm:!leading-[1.03] [text-shadow:0_2px_30px_rgba(6,40,100,.3)]">
            <Words go={go} text="Powering the future of" delay={D + 0.1} />
            <br className="hidden sm:block" />
            <Words go={go} text="autonomous flight" delay={D + 0.4} className="text-white/75" />
          </h1>
          <motion.p
            {...fade(go, 0.7)}
            className="mt-5 max-w-md text-[14.5px] font-medium leading-relaxed text-[#08214a] [text-shadow:0_0_14px_rgba(255,255,255,.95),0_0_2px_rgba(255,255,255,.8)] md:text-[16px]"
          >
            Weatherproof stations where any drone can land, charge and fly on — infrastructure for commercial and defence fleets.
          </motion.p>
          <motion.div ref={ctas} {...fade(go, 0.85)} className="mt-6 flex justify-center gap-2.5 md:gap-3">
            <Link to="/defence" className="btn-glass max-sm:!px-4 max-sm:!text-[11px]">Defence</Link>
            <Link to="/technology" className="btn-lime max-sm:!pl-4 max-sm:!text-[11px]">
              <span className="sm:hidden">Technology</span><span className="hidden sm:inline">Explore technology</span>
              <span className="dot"><ArrowUpRight size={15} /></span>
            </Link>
          </motion.div>

          <div className="mt-auto w-full pb-3 pt-4 md:pb-5">
            <CardArc go={go} box={ref} above={ctas} />
            <motion.div {...fade(go, 1.5)} className="mt-2 font-mono text-[10.5px] uppercase tracking-[.14em] text-[#08214a]/70 md:text-[11px]">
              <span className="sm:hidden">Engineered in Bhubaneswar, India</span><span className="hidden sm:inline">Designed &amp; engineered in Bhubaneswar, India</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
