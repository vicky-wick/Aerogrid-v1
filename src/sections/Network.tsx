import { useEffect, useRef } from 'react'
import { gsap } from '../lib/smooth'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { SectionHeader } from '../components/ui'

gsap.registerPlugin(MotionPathPlugin)

const STATIONS = [
  { x: 90, y: 400, label: 'Urban' },
  { x: 300, y: 230, label: 'Industrial' },
  { x: 520, y: 360, label: 'Rural' },
  { x: 730, y: 180, label: 'Coastal' },
  { x: 920, y: 310, label: 'Border' },
]
const PATH = 'M90 400 C 170 390, 210 240, 300 230 S 450 370, 520 360 S 650 180, 730 180 S 880 320, 920 310'

export default function Network() {
  const root = useRef<HTMLDivElement>(null)
  const batt = useRef<HTMLSpanElement>(null)
  const battBar = useRef<HTMLSpanElement>(null)
  const hop = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const path = root.current!.querySelector<SVGPathElement>('#net-path')!
      const len = path.getTotalLength()
      gsap.set('#net-trail', { strokeDasharray: len, strokeDashoffset: len })
      const fr = STATIONS.map((s) => {
        let best = 0, bd = Infinity
        for (let i = 0; i <= 300; i++) {
          const p = path.getPointAtLength((i / 300) * len)
          const d = (p.x - s.x) ** 2 + (p.y - s.y) ** 2
          if (d < bd) { bd = d; best = i / 300 }
        }
        return best
      })
      gsap.timeline({
        scrollTrigger: {
          trigger: root.current!.querySelector('.net-map'),
          start: 'top 80%',
          end: 'bottom 35%',
          scrub: 0.8,
          onUpdate: ({ progress: p }) => {
            let seg = 0
            while (seg < fr.length - 2 && p > fr[seg + 1]) seg++
            const local = Math.min(1, Math.max(0, (p - fr[seg]) / (fr[seg + 1] - fr[seg] || 1)))
            const near = Math.min(...fr.map((f) => Math.abs(p - f)))
            const level = near < 0.025 ? 100 : Math.round(100 - local * 65)
            if (batt.current) batt.current.textContent = `${level}%`
            if (battBar.current) {
              battBar.current.style.transform = `scaleX(${level / 100})`
              battBar.current.style.backgroundColor = level < 45 ? '#f59e0b' : '#45c35b'
            }
            if (hop.current) hop.current.textContent = `${Math.min(STATIONS.length - 1, seg + 1)} / ${STATIONS.length - 1}`
            root.current!.querySelectorAll<SVGGElement>('.net-st').forEach((g, i) => g.classList.toggle('lit', p >= fr[i] - 0.01))
          },
        },
      })
        .to('#net-drone', { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true }, ease: 'none' }, 0)
        .to('#net-trail', { strokeDashoffset: 0, ease: 'none' }, 0)
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="network" ref={root} className="bg-soft py-24 md:py-32">
      <div className="container-x">
        <SectionHeader
          eyebrow="The network"
          title="Multi-hop charging. Virtually unlimited range."
          text="Like EV charging for the sky — a shared, open network of stations across urban, industrial, rural, coastal and route-based corridors. Any compatible drone can land, recharge and continue, hop after hop."
        />

        <div className="net-map card mt-12 overflow-hidden p-4 md:p-6">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 px-1 pb-4 text-sm text-muted">
            <span>Hop <span ref={hop} className="font-medium tabular-nums text-fg">1 / 4</span></span>
            <span className="flex items-center gap-2">
              Battery
              <span className="inline-block h-1.5 w-20 overflow-hidden rounded-full bg-line"><span ref={battBar} className="block h-full origin-left bg-green" /></span>
              <span ref={batt} className="font-medium tabular-nums text-fg">100%</span>
            </span>
            <span className="ml-auto hidden text-xs md:inline">Scroll to fly the route · illustrative</span>
          </div>
          <svg viewBox="0 0 1000 480" className="h-auto w-full">
            <defs>
              <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#d9dce1" /></pattern>
            </defs>
            <rect width="1000" height="480" fill="url(#dots)" />
            <path id="net-path" d={PATH} fill="none" stroke="#c9cdd3" strokeWidth="2" strokeDasharray="5 7" />
            <path id="net-trail" d={PATH} fill="none" stroke="#2b8cf0" strokeWidth="2.5" strokeLinecap="round" />
            {STATIONS.map((s, i) => (
              <g key={i} className="net-st [&.lit_.core]:fill-[#45c35b] [&.lit_.hex]:stroke-[#45c35b] [&.lit_.lbl]:fill-[#0b0d12]" transform={`translate(${s.x} ${s.y})`}>
                <polygon className="hex transition-colors duration-300" points="0,-14 12.1,-7 12.1,7 0,14 -12.1,7 -12.1,-7" fill="#ffffff" stroke="#c9cdd3" strokeWidth="1.75" />
                <circle className="core transition-colors duration-300" r="4" fill="#c9cdd3" />
                <text className="lbl fill-[#8b9098] transition-colors" y={i % 2 ? -26 : 36} textAnchor="middle" fontSize="15" fontFamily="Inter, sans-serif" fontWeight="500">{s.label}</text>
              </g>
            ))}
            <g id="net-drone">
              <rect x="-9" y="-6" width="18" height="12" rx="4" fill="#0b0d12" />
              {[[-12, -10], [12, -10], [-12, 10], [12, 10]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="6" fill="none" stroke="#2b8cf0" strokeWidth="1.75" />
              ))}
            </g>
          </svg>
        </div>
      </div>
    </section>
  )
}
