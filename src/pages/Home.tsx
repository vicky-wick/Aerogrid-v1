import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Hero from '../sections/Hero'
import How from '../sections/How'
import { CTA } from '../components/PageHeader'
import { Reveal, SectionHeader } from '../components/ui'
import { SectorMarquee, Statement, Facts } from '../sections/Intro'

const EXPLORE = [
  { to: '/technology', k: 'Technology', t: 'The station & the network', d: 'Explore the docking station in 3D and see how multi-hop charging extends range.', img: '/images/drone-forest.jpg' },
  { to: '/applications', k: 'Applications', t: 'One network, every mission', d: 'Logistics, agriculture, surveillance, inspection and emergency response.', img: '/images/logistics.jpg' },
  { to: '/defence', k: 'Defence', t: 'Persistent ISR, mission after mission', d: 'Ruggedised charging nodes for borders, coastlines and forward bases.', img: '/images/defence-soldier.jpg' },
]

export default function Home() {
  return (
    <>
      <Hero />
      <SectorMarquee />
      <section className="bg-bg pb-24 pt-16 md:pb-32 md:pt-24">
        <div className="container-x">
          <div className="text-center"><span className="eyebrow">About us</span></div>
          <div className="mt-8"><Statement /></div>
          <Facts />
        </div>
      </section>
      <How />
      <section className="bg-soft py-24 md:py-32">
        <div className="container-x">
          <SectionHeader eyebrow="Explore" title="Everything AeroGrid is building." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {EXPLORE.map((c, i) => (
              <Reveal key={c.to} delay={i * 0.06}>
                <Link to={c.to} className="group block overflow-hidden rounded-[22px] bg-bg transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgba(10,30,70,.35)]">
                  <div className="aspect-[16/10] overflow-hidden">
                    <img src={c.img} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-[1.2s] ease-out group-hover:scale-[1.06]" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <span className="eyebrow">{c.k}</span>
                      <ArrowUpRight size={18} className="text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
                    </div>
                    <h3 className="mt-3 text-lg font-semibold tracking-tight">{c.t}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-body">{c.d}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <CTA soft={false} />
    </>
  )
}
