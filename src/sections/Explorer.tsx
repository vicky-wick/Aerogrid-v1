import { lazy, Suspense, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Layers, Plug, ShieldCheck, Crosshair, SunMedium, MousePointer2 } from 'lucide-react'
import { SectionHeader, useInView } from '../components/ui'
import type { PartKey } from '../scene/ExplorerScene'

const ExplorerScene = lazy(() => import('../scene/ExplorerScene'))

const INFO: Record<PartKey, { icon: typeof Plug; t: string; d: string; spec: string[] }> = {
  connector: { icon: Plug, t: 'Conductive contacts', d: 'Automatic electrical connection through contact plates that mate with the retrofit kit on the drone’s underside.', spec: ['Automatic mating', 'Fast conductive charging', 'No battery removal'] },
  alignment: { icon: Crosshair, t: 'Alignment pad', d: 'Landing markers and a guided pad bring the airframe into the exact position needed for contact.', spec: ['Visual landing markers', 'Mechanical centring', 'Multi-airframe tolerant'] },
  enclosure: { icon: ShieldCheck, t: 'Weatherproof enclosure', d: 'A sealed, ruggedised housing for rooftops, industrial yards, farmland and coastal sites.', spec: ['All-weather operation', 'Sealed electronics', 'Remote monitoring'] },
  power: { icon: SunMedium, t: 'Power module', d: 'Grid or off-grid power electronics that feed the pad and meter every session for billing.', spec: ['Per-session / per-kWh metering', 'Grid or off-grid', 'Fleet telemetry'] },
}

export default function Explorer() {
  const [exploded, setExploded] = useState(false)
  const [active, setActive] = useState<PartKey | null>(null)
  const [tactical, setTactical] = useState(false)
  const { ref, seen, visible } = useInView<HTMLDivElement>('300px')
  const info = active ? INFO[active] : null
  const pick = (k: PartKey) => setActive((a) => (a === k ? null : k))

  return (
    <section id="explorer" className="bg-bg py-24 md:py-32">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader eyebrow="The station" title="Engineered to dock. Built to last." />
          <p className="flex items-center gap-2 text-sm text-muted"><MousePointer2 size={15} /> Drag to rotate · pinch or scroll to zoom</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div ref={ref} data-lenis-prevent className="relative h-[460px] overflow-hidden rounded-3xl border border-line bg-surface md:h-[580px]">
            {seen && (
              <Suspense fallback={null}>
                <ExplorerScene exploded={exploded} active={active} onPick={pick} tactical={tactical} paused={!visible} />
              </Suspense>
            )}
            <div className="absolute left-4 top-4 rounded-full border border-line bg-surface/90 px-3 py-1 text-[11px] text-muted">Concept model</div>
            <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
              <Chip on={exploded} onClick={() => setExploded((e) => !e)}><Layers size={14} /> {exploded ? 'Assemble' : 'Exploded view'}</Chip>
              <Chip on={tactical} onClick={() => setTactical((t) => !t)}><ShieldCheck size={14} /> {tactical ? 'Defence finish' : 'Commercial finish'}</Chip>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {(Object.keys(INFO) as PartKey[]).map((k) => {
              const { icon: Icon, t } = INFO[k]
              const on = active === k
              return (
                <button key={k} onClick={() => pick(k)} className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${on ? 'border-brand/40 bg-brand-tint' : 'border-line bg-surface hover:bg-soft'}`}>
                  <Icon size={18} strokeWidth={1.75} className={on ? 'text-brand' : 'text-muted'} />
                  <span className={`text-[15px] font-medium ${on ? 'text-fg' : 'text-body'}`}>{t}</span>
                </button>
              )
            })}
            <div className="card mt-2 flex-1 p-6">
              <AnimatePresence mode="wait">
                {info ? (
                  <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                    <h3 className="font-display text-xl font-semibold">{info.t}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-body">{info.d}</p>
                    <ul className="mt-5 space-y-2">
                      {info.spec.map((s) => (
                        <li key={s} className="flex items-center gap-2.5 text-sm text-fg"><span className="h-1.5 w-1.5 rounded-full bg-brand" />{s}</li>
                      ))}
                    </ul>
                  </motion.div>
                ) : (
                  <motion.p key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm leading-relaxed text-muted">
                    Choose a subsystem from the list or tap a point on the model — it will be labelled and turned to face you.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${on ? 'border-focus bg-brand-tint text-fg' : 'border-line bg-surface text-fg hover:bg-soft'}`}>
      {children}
    </button>
  )
}
