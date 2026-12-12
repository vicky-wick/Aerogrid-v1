import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment, Lightformer, Html } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'
import * as THREE from 'three'
import { Dock } from './Dock'
import { Drone } from './Drone'
import { GroundShadow } from './HeroScene'

export type PartKey = 'connector' | 'enclosure' | 'alignment' | 'power'

export const PARTS: Record<PartKey, { label: string; note: string; pos: [number, number, number]; explodedY: number }> = {
  connector: { label: 'Conductive contacts', note: 'Auto-mating · fast charge', pos: [0.15, 0.52, -0.2], explodedY: 0.95 },
  alignment: { label: 'Alignment pad', note: 'Guided precision landing', pos: [1.15, 0.48, 0.75], explodedY: 0.75 },
  enclosure: { label: 'Weatherproof enclosure', note: 'Sealed, all-weather housing', pos: [-1.75, 0.95, 0], explodedY: 1.3 },
  power: { label: 'Power module', note: 'Grid / off-grid · metered', pos: [1.9, 0.12, -1.1], explodedY: 0 },
}

type Props = { exploded: boolean; active: PartKey | null; onPick: (k: PartKey) => void; tactical: boolean; paused?: boolean }
type Controls = { getAzimuthalAngle: () => number; autoRotate: boolean; addEventListener: (t: string, f: () => void) => void; removeEventListener: (t: string, f: () => void) => void }

function Scene({ exploded, active, onPick, tactical }: Props) {
  const e = useRef(0)
  const model = useRef<THREE.Group>(null)
  const drone = useRef<THREE.Group>(null)
  const controls = useThree((s) => s.controls) as unknown as Controls | null
  const focusing = useRef(false)

  // when a part is chosen, turn the model so that part faces the viewer
  useEffect(() => {
    focusing.current = !!active
    if (controls) controls.autoRotate = !active
  }, [active, controls])
  useEffect(() => {
    if (!controls) return
    const stop = () => { focusing.current = false }
    controls.addEventListener('start', stop)
    return () => controls.removeEventListener('start', stop)
  }, [controls])

  useFrame((state, dt) => {
    e.current = THREE.MathUtils.damp(e.current, exploded ? 1 : 0, 4, dt)
    if (drone.current) drone.current.position.y = 0.9 + e.current * 2.4 + Math.sin(state.clock.elapsedTime * 1.5) * 0.04 * e.current
    if (focusing.current && active && model.current && controls) {
      const [x, , z] = PARTS[active].pos
      const want = controls.getAzimuthalAngle() - Math.atan2(x, z) + 0.35
      const d = Math.atan2(Math.sin(want - model.current.rotation.y), Math.cos(want - model.current.rotation.y))
      model.current.rotation.y += d * (1 - Math.exp(-3 * dt))
      if (Math.abs(d) < 0.002) focusing.current = false
    }
  })

  return (
    <group ref={model}>
      <group ref={drone} position={[0, 0.9, 0]}>
        <Drone spin={() => e.current * 0.5} variant={tactical ? 'tactical' : 'commercial'} />
      </group>
      <Dock explode={() => e.current} charge={() => 0.6 - e.current * 0.4} highlight={active} tactical={tactical} />
      {(Object.keys(PARTS) as PartKey[]).map((k) => (
        <Hotspot key={k} k={k} e={e} active={active === k} onPick={onPick} />
      ))}
    </group>
  )
}

function Hotspot({ k, e, active, onPick }: { k: PartKey; e: React.MutableRefObject<number>; active: boolean; onPick: (k: PartKey) => void }) {
  const part = PARTS[k]
  const g = useRef<THREE.Group>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const v = useRef(new THREE.Vector3())
  useFrame(({ camera }) => {
    if (!g.current) return
    g.current.position.y = part.pos[1] + e.current * part.explodedY
    // flip the label to the left when the point is on the right side of the view
    if (wrap.current) {
      g.current.getWorldPosition(v.current).project(camera)
      wrap.current.classList.toggle('flip', v.current.x > 0.05)
    }
  })
  return (
    <group ref={g} position={part.pos}>
      <Html zIndexRange={active ? [40, 30] : [20, 0]} style={{ pointerEvents: "none" }}>
        <div ref={wrap} className="group relative" style={{ transform: 'translate(-12px, -12px)' }}>
          <button
            onClick={() => onPick(k)}
            aria-label={part.label}
            style={{ pointerEvents: 'auto' }}
            className={`relative grid h-6 w-6 place-items-center rounded-full border transition-colors ${active ? 'border-brand bg-brand/25' : 'border-white/50 bg-black/50 hover:border-white'}`}
          >
            <span className={`absolute inset-0 animate-ping rounded-full border ${active ? 'border-brand' : 'border-white/40'}`} style={{ animationDuration: '2.2s' }} />
            <span className={`h-2 w-2 rounded-full ${active ? 'bg-brand' : 'bg-white'}`} />
          </button>
          <AnimatePresence>
            {active && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="absolute left-3 top-3 group-[.flip]:left-auto group-[.flip]:right-3">
                <svg width="64" height="30" className="absolute left-0 top-[-28px] overflow-visible group-[.flip]:left-auto group-[.flip]:right-0 group-[.flip]:-scale-x-100">
                  <path d="M0 28 L28 0 L64 0" fill="none" stroke="#9cc0ff" strokeWidth="1.5" pathLength={100} className="draw-line" />
                </svg>
                <motion.div
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-[66px] top-[-52px] whitespace-nowrap group-[.flip]:left-auto group-[.flip]:right-[66px] rounded-lg border border-line bg-surface/95 px-3 py-2 shadow-black/40 backdrop-blur"
                >
                  <div className="text-[13px] font-medium text-fg">{part.label}</div>
                  <div className="mt-0.5 text-xs font-semibold text-brand">{part.note}</div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Html>
    </group>
  )
}

export default function ExplorerScene(props: Props) {
  return (
    <Canvas
      frameloop={props.paused ? 'never' : 'always'}
      dpr={[1, 1.5]}
      camera={{ position: [5.4, 3.8, 6.2], fov: 38 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <ambientLight intensity={0.45} />
      <pointLight position={[-4, 3, -3]} intensity={18} color="#4f8ff7" />
      <directionalLight position={[4, 8, 5]} intensity={1.3} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={1.6} position={[0, 5, -6]} scale={[10, 3, 1]} color="#ffffff" />
        <Lightformer intensity={1} position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#dbe7fb" />
        <Lightformer intensity={1} position={[6, 2, 2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#ffffff" />
      </Environment>
      <Scene {...props} />
      <GroundShadow size={5.6} />
      <OrbitControls makeDefault enablePan={false} enableDamping minDistance={4.5} maxDistance={11} maxPolarAngle={Math.PI / 2.1} target={[0, 1.1, 0]} autoRotate autoRotateSpeed={0.5} />
    </Canvas>
  )
}
