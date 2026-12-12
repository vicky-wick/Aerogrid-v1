import { BatteryLow, Hand, Timer, Route, Navigation, Magnet, Zap, Send } from 'lucide-react'
import { Reveal, SectionHeader } from '../components/ui'

const PROBLEMS = [
  { icon: BatteryLow, t: 'Limited endurance', d: 'Missions are capped by a single battery charge.' },
  { icon: Hand, t: 'Manual charging', d: 'Crews swap batteries by hand at every site.' },
  { icon: Timer, t: 'Fleet downtime', d: 'Time on the ground is coverage lost.' },
  { icon: Route, t: 'No route infrastructure', d: 'Long BVLOS corridors have nowhere to recharge.' },
]

const STEPS = [
  { icon: Navigation, t: 'Approach', d: 'The drone navigates to the nearest AeroGrid station on its route.' },
  { icon: Magnet, t: 'Dock', d: 'Proprietary docking aligns the airframe and connects automatically.' },
  { icon: Zap, t: 'Charge', d: 'Fast conductive charging — no battery removal, no ground crew.' },
  { icon: Send, t: 'Deploy', d: 'The drone resumes its mission or hops to the next station.' },
]

export default function How() {
  return (
    <>
      {/* Problem */}
      <section className="bg-soft py-24 md:py-32">
        <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <SectionHeader
            eyebrow="The challenge"
            title="The sky has no limits. Battery life shouldn’t either."
            text="Drones are ready to transform logistics, agriculture, inspection and national security. What holds them back isn’t the aircraft — it’s the lack of shared infrastructure to keep them powered in the field."
          />
          <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {PROBLEMS.map(({ icon: Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 0.06} className="bg-surface p-7">
                <Icon size={20} strokeWidth={1.75} className="text-brand" />
                <h3 className="mt-5 font-display text-lg font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-bg py-24 md:py-32">
        <div className="container-x">
          <SectionHeader
            eyebrow="How it works"
            title={<>Four steps. <span className="brand-text">Zero human hands.</span></>}
            text="Every AeroGrid station follows the same autonomous cycle, so drones can operate continuously without returning to base."
          />
          <ol className="relative mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="absolute left-0 right-0 top-6 hidden h-px bg-line lg:block" />
            {STEPS.map(({ icon: Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 0.08}>
                <li className="relative">
                  <div className="relative grid h-12 w-12 place-items-center rounded-full border border-line bg-surface text-brand">
                    <Icon size={19} strokeWidth={1.75} />
                  </div>
                  <div className="mt-6 text-xs font-medium tabular-nums text-muted">0{i + 1}</div>
                  <h3 className="mt-1 font-display text-xl font-semibold">{t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-body">{d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
