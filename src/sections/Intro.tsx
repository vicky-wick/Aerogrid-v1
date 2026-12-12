import { useEffect, useRef } from 'react'
import { BatteryCharging, Building2, Plane, Radar, ShieldCheck, Sprout, Truck, Zap, Route, Siren } from 'lucide-react'
import { Reveal } from '../components/ui'
import { gsap } from '../lib/smooth'

const SECTORS = [
  [Truck, 'Logistics'], [Sprout, 'Agriculture'], [Radar, 'Surveillance'], [Building2, 'Infrastructure'],
  [Siren, 'Emergency response'], [ShieldCheck, 'Defence'], [Plane, 'BVLOS corridors'], [Route, 'Multi-hop networks'],
] as const

/** Sector strip — scrolls endlessly like a logo wall. */
export function SectorMarquee() {
  const row = [...SECTORS, ...SECTORS]
  return (
    <div className="relative overflow-hidden py-8 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div className="animate-marquee flex w-max gap-14">
        {row.map(([Icon, label], i) => (
          <span key={i} className="flex items-center gap-2.5 whitespace-nowrap text-[17px] font-semibold tracking-tight text-[#a3a7ae]">
            <Icon size={20} strokeWidth={2} /> {label}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Big statement whose words light up as you scroll. */
export function Statement() {
  const root = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-w]', { opacity: 0.15, filter: 'blur(4px)' }, {
        opacity: 1, filter: 'blur(0px)', stagger: 0.05, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'bottom 45%', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const w = (t: string, muted = false) => t.split(' ').map((x, i) => <span key={t + i} data-w className={`inline-block ${muted ? 'text-[#a3a7ae]' : ''}`}>{x}&nbsp;</span>)
  const icon = (bg: string, node: JSX.Element) => (
    <span data-w className={`mx-1 inline-grid h-[0.95em] w-[0.95em] translate-y-[0.12em] place-items-center rounded-full align-baseline ${bg}`}>{node}</span>
  )

  return (
    <h2 ref={root} className="mx-auto max-w-4xl text-center font-display text-[clamp(1.9rem,1rem+3.2vw,3.4rem)] font-medium leading-[1.12] tracking-[-0.04em]">
      {w('A charging network for the sky — built to keep')}
      {icon('bg-sky text-white', <Zap className="h-[0.5em] w-[0.5em]" />)}
      {w('every drone flying')}
      <br className="hidden md:block" />
      {w('and', true)}
      {icon('bg-lime text-fg', <BatteryCharging className="h-[0.5em] w-[0.5em]" />)}
      {w('every mission on time.', true)}
    </h2>
  )
}

/** Bento of quick facts. */
export function Facts() {
  return (
    <div className="mt-16 grid gap-4 md:grid-cols-3 md:grid-rows-[auto_auto]">
      <Reveal className="md:row-span-2">
        <div className="relative h-full min-h-[380px] overflow-hidden rounded-[22px] bg-sky">
          <img src="/images/drone-forest.jpg" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-sky/40 to-transparent" />
          <div className="absolute left-5 top-5 font-display text-xl font-semibold tracking-tight text-white">AeroGrid</div>
          <div className="absolute inset-x-4 bottom-4 rounded-[18px] bg-white p-5">
            <div className="font-display text-[3.2rem] font-medium leading-none tracking-[-0.05em]">5+</div>
            <p className="mt-3 text-sm text-body">Industries served by one open charging network — from farms to forward bases.</p>
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.08} className="md:row-span-2">
        <div className="flex h-full min-h-[380px] flex-col rounded-[22px] bg-surface p-6">
          <div className="text-sm text-body">Operation, without crews</div>
          <div className="mt-3 font-display text-[3.2rem] font-medium leading-none tracking-[-0.05em]">24/7</div>
          <p className="mt-auto max-w-xs text-[15px] leading-relaxed text-fg">
            “Like EV charging for the sky — drones land, connect and recharge on their own, then fly on.”
          </p>
          <div className="mt-4 font-mono text-[11px] uppercase tracking-[.12em] text-muted">The AeroGrid idea</div>
        </div>
      </Reveal>
      <Reveal delay={0.16}>
        <div className="flex min-h-[200px] flex-col rounded-[22px] bg-lime p-6">
          <div className="text-sm text-fg/70">Flight range</div>
          <div className="mt-3 font-display text-[3.2rem] font-medium leading-none tracking-[-0.05em]">Multi-hop</div>
          <p className="mt-auto text-sm text-fg/80">Station-to-station charging — range limited only by the network.</p>
        </div>
      </Reveal>
      <Reveal delay={0.22}>
        <div className="flex items-center justify-between rounded-[22px] bg-[#0b0d12] p-6 text-white">
          <div className="text-sm text-white/70">Founded in Bhubaneswar</div>
          <div className="font-display text-[2.6rem] font-medium leading-none tracking-[-0.05em]">2026</div>
        </div>
      </Reveal>
    </div>
  )
}
