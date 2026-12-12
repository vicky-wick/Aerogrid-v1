import { Check, PlugZap, Wrench } from 'lucide-react'
import { Reveal, SectionHeader } from '../components/ui'

const MODELS = [
  { icon: PlugZap, tag: 'Service', t: 'Charging network', d: 'Pay-per-use access to AeroGrid stations — like EV charging, built for drones.', items: ['Pay per charging session', 'Pay per kWh delivered', 'Subscription tiers for heavy users', 'Open to any compatible drone'] },
  { icon: Wrench, tag: 'Hardware', t: 'Universal retrofit kit', d: 'Make an existing fleet AeroGrid-ready with one kit for diverse drones and batteries.', items: ['Outright hardware sales', 'Flexible leasing', 'Multi-drone, multi-battery compatibility', 'Low adoption barrier'] },
]

export default function Business() {
  return (
    <section id="business" className="bg-bg py-24 md:py-32">
      <div className="container-x">
        <SectionHeader
          center
          eyebrow="Business model"
          title="A hybrid model built for scale."
          text="Shared infrastructure lowers adoption barriers and creates a true open charging network for drone fleets."
        />
        <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-2">
          {MODELS.map(({ icon: Icon, tag, t, d, items }, i) => (
            <Reveal key={t} delay={i * 0.08} className="card p-8 md:p-10">
              <div className="flex items-center justify-between">
                <div className={`grid h-11 w-11 place-items-center rounded-xl ${i ? 'bg-brand-tint text-brand' : 'bg-brand-tint text-brand'}`}><Icon size={20} strokeWidth={1.75} /></div>
                <span className="text-xs font-medium uppercase tracking-wider text-muted">{tag}</span>
              </div>
              <h3 className="mt-7 font-display text-2xl font-semibold">{t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-body">{d}</p>
              <ul className="mt-7 space-y-3 border-t border-line pt-6">
                {items.map((x) => (
                  <li key={x} className="flex items-center gap-3 text-[15px]"><Check size={16} className="shrink-0 text-brand" />{x}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
