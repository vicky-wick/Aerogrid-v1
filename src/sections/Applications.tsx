import { Package, Sprout, ScanEye, Cable, Siren } from 'lucide-react'
import { Reveal, SectionHeader } from '../components/ui'

const APPS = [
  { icon: Package, t: 'Logistics & delivery', d: 'Station-to-station relays extend delivery corridors far beyond one battery.', img: '/images/logistics.jpg' },
  { icon: Sprout, t: 'Agriculture', d: 'Field-side docks keep spraying and survey drones working all day.', img: '/images/agriculture.jpg' },
  { icon: ScanEye, t: 'Surveillance & security', d: 'Persistent coverage of cities, campuses and critical sites.', img: '/images/surveillance-city.jpg' },
  { icon: Cable, t: 'Infrastructure inspection', d: 'Route-based stations along power lines, pipelines and highways.', img: '/images/infrastructure.jpg' },
  { icon: Siren, t: 'Emergency response', d: 'Pre-positioned, always-charged drones ready to launch instantly.', img: '/images/rural.jpg' },
]

export default function Applications({ header = true }: { header?: boolean }) {
  return (
    <section id="applications" className={`bg-bg ${header ? "py-24 md:py-32" : "py-16 md:py-20"}`}>
      <div className="container-x">
        {header && <SectionHeader
          eyebrow="Applications"
          title="One network. Every mission."
          text="Shared, multi-drone-compatible infrastructure removes the biggest barrier to fleet adoption across industries."
        />}
        <div className={`${header ? "mt-12" : ""} grid gap-5 sm:grid-cols-2 lg:grid-cols-6`}>
          {APPS.map(({ icon: Icon, t, d, img }, i) => (
            <Reveal key={t} delay={(i % 3) * 0.06} className={i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}>
              <article className="group">
                <div className={`overflow-hidden rounded-2xl bg-soft ${i < 2 ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
                  <img src={img} alt={t} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Icon size={17} strokeWidth={1.75} className="text-brand" />
                  <h3 className="font-display text-lg font-semibold">{t}</h3>
                </div>
                <p className="mt-1.5 text-[15px] leading-relaxed text-body">{d}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
