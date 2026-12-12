import { Radar, Mountain, Waves, Tent, Truck, Siren, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '../components/ui'

const CAPS = [
  { icon: Radar, t: 'Persistent ISR', d: 'Rotate drones through docks to hold a watch around the clock.' },
  { icon: Mountain, t: 'Border corridors', d: 'Station chains extend patrols across long, remote and high-altitude stretches.' },
  { icon: Waves, t: 'Coastal surveillance', d: 'Weatherproof shoreline and island nodes for maritime awareness.' },
  { icon: Tent, t: 'Forward bases', d: 'Rapidly deployable docks give outposts an organic drone capability.' },
  { icon: Truck, t: 'Tactical resupply', d: 'Multi-hop logistics drones carry critical supplies to the last mile.' },
  { icon: Siren, t: 'HADR', d: 'Pre-charged fleets for humanitarian assistance and disaster relief.' },
]

const CONCEPTS = [
  { code: 'AG-T1', t: 'Tactical Field Dock', d: 'Compact, rugged station for rapid deployment by small teams at outposts.' },
  { code: 'AG-M', t: 'Perimeter Mesh', d: 'Interlinked nodes for base perimeters and border corridors, enabling relay patrols.' },
  { code: 'AG-RK', t: 'Mil Retrofit Kit', d: 'The universal charging kit adapted for in-service military UAV platforms.' },
]

export default function Defence() {
  return (
    <section id="defence" className="relative overflow-hidden bg-night text-white">
      <div className="relative">
        <img src="/images/defence-soldier.jpg" alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[center_30%] opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-night via-night/90 to-night/40" />
        <div className="container-x relative pb-24 pt-36 md:pb-32 md:pt-44">
          <Reveal className="max-w-2xl">
            <div className="eyebrow !text-olive">Defence &amp; homeland security</div>
            <h1 className="mt-5 text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-[1.04] tracking-[-0.045em]">Persistent eyes in the sky. Mission after mission.</h1>
            <p className="lead mt-5 !text-slate-300">
              In defence, endurance is capability. AeroGrid’s autonomous docking and charging infrastructure is being
              developed for the armed forces, paramilitary and homeland-security agencies — so drones can hold a watch,
              not just fly a sortie.
            </p>
            <Link to="/contact" className="group mt-9 btn-primary">
              Request a defence briefing <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Reveal>
        </div>
      </div>

      <div className="container-x pb-24 md:pb-32">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {CAPS.map(({ icon: Icon, t, d }, i) => (
            <Reveal key={t} delay={(i % 3) * 0.06} className="bg-night p-7">
              <Icon size={20} strokeWidth={1.75} className="text-brand" />
              <h3 className="mt-5 font-display text-lg font-semibold">{t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{d}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-20 flex flex-wrap items-end justify-between gap-4">
          <h3 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">Defence product concepts</h3>
          <p className="max-w-sm text-sm text-slate-400">Concept roadmap in development. Specifications shared with qualified partners on request.</p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {CONCEPTS.map(({ code, t, d }, i) => (
            <Reveal key={code} delay={i * 0.06} className="rounded-2xl border border-white/10 p-7 transition-colors hover:border-olive/50">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-olive">{code}</span>
                <span className="text-slate-500">Concept</span>
              </div>
              <h4 className="mt-6 font-display text-xl font-semibold">{t}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{d}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-10">
          <p className="max-w-xl font-display text-xl leading-snug text-slate-200 md:text-2xl">
            Designed and engineered in Bhubaneswar — indigenous charging infrastructure for India’s unmanned capability.
          </p>
          <Link to="/contact" className="text-sm font-medium text-olive underline-offset-4 hover:underline">Partner on a pilot →</Link>
        </Reveal>
      </div>
    </section>
  )
}
