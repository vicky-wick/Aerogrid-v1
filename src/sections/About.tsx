import { Reveal, SectionHeader } from '../components/ui'

const FACTS = [
  ['Headquarters', 'Bhubaneswar, Odisha'],
  ['Founded', '2026'],
  ['Team', '2–10 people'],
  ['Industry', 'Aviation & aerospace components'],
]

const PILLARS = [
  ['Mission', 'Enable fully hands-free, continuous drone operations by building the charging infrastructure fleets are missing.'],
  ['Approach', 'Proprietary docking geometry, automatic connection and fast conductive charging — designed for drones that already exist.'],
  ['Vision', 'An open, nationwide network of drone stations, as common for UAVs as fuel stations are for cars.'],
]

export default function About({ header = true }: { header?: boolean }) {
  return (
    <section id="about" className={`bg-bg ${header ? "py-24 md:py-32" : "py-16 md:py-20"}`}>
      <div className="container-x grid gap-14 lg:grid-cols-2 lg:items-center">
        <div>
          {header && <SectionHeader
            eyebrow="About AeroGrid"
            title="Infrastructure for the next era of flight."
            text="AeroGrid Technologies Pvt Ltd is building a widespread network of weatherproof autonomous docking stations that give drones virtually unlimited endurance through multi-hop charging — across urban, industrial, rural, coastal and route-based areas."
          />}
          <Reveal delay={0.1}>
            <dl className={`${header ? "mt-10 border-t pt-8" : ""} grid grid-cols-2 gap-x-8 gap-y-6 border-line`}>
              {FACTS.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-medium uppercase tracking-wider text-muted">{k}</dt>
                  <dd className="mt-1.5 font-display font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
        <Reveal className="overflow-hidden rounded-3xl">
          <img src="/images/drone-forest.jpg" alt="Drone flying over forest" loading="lazy" decoding="async" className="aspect-[4/3] h-full w-full object-cover" />
        </Reveal>
      </div>

      <div className="container-x mt-20 grid gap-10 border-t border-line pt-14 md:grid-cols-3">
        {PILLARS.map(([t, d], i) => (
          <Reveal key={t} delay={i * 0.06}>
            <h3 className="font-display text-lg font-semibold">{t}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-body">{d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
