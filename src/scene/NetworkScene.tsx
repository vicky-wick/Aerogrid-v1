import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Line, Grid } from '@react-three/drei'
import * as THREE from 'three'
import { Drone } from './Drone'
import { Dock } from './Dock'

/** Live readout hook for the DOM overlay (no React re-renders from the render loop). */
export const networkStatus = { onUpdate: null as null | ((lines: { name: string; text: string; pct: number | null }[]) => void) }

const S = 0.5 // model scale
const STATIONS: [number, number, number][] = [
  [-5.4, 0, 1.3],
  [-2.7, 0, -1.3],
  [0, 0, 0.9],
  [2.8, 0, -1.2],
  [5.4, 0, 1.1],
]
const STEP = 5.2 // seconds per hop (charge + flight)
const CHARGE = 2.6
const smooth = (t: number) => t * t * (3 - 2 * t)

type Flight = { name: string; seq: number[]; offset: number }
const FLIGHTS: Flight[] = [
  { name: 'Drone A', seq: [0, 1, 2, 1], offset: 0 },
  { name: 'Drone B', seq: [4, 3, 2, 3], offset: STEP },
]

const v = (p: [number, number, number], y = 0) => new THREE.Vector3(p[0], p[1] + y, p[2])

function Sim() {
  const charge = useRef<number[]>(STATIONS.map(() => 0))
  const drones = useRef<THREE.Group[]>([])
  const spins = useRef<number[]>(FLIGHTS.map(() => 1))
  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), curve: new THREE.QuadraticBezierCurve3() }), [])
  const last = useRef('')
  const { size } = useThree()
  const mobile = size.width < 768

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    // camera: slow drift
    const cx = Math.sin(t * 0.07) * 1.6
    state.camera.position.set(cx, mobile ? 7 : 5.2, mobile ? 15 : 11)
    // aim below the stations so they sit in the upper part of the frame, clear of the headline
    state.camera.lookAt(cx * 0.3, mobile ? 2.6 : 2.2, 0)

    charge.current.fill(0)
    const lines: { name: string; text: string; pct: number | null }[] = []
    FLIGHTS.forEach((f, k) => {
      const T = t + f.offset
      const step = Math.floor(T / STEP)
      const local = T % STEP
      const from = f.seq[step % f.seq.length]
      const to = f.seq[(step + 1) % f.seq.length]
      const g = drones.current[k]
      if (!g) return
      tmp.a.copy(v(STATIONS[from], 0.9 * S))
      tmp.b.copy(v(STATIONS[to], 0.9 * S))
      if (local < CHARGE) {
        const c = smooth(local / CHARGE)
        charge.current[from] = Math.max(charge.current[from], c)
        g.position.copy(tmp.a)
        spins.current[k] = local < 0.4 ? 1 - local / 0.4 : local > CHARGE - 0.4 ? (local - (CHARGE - 0.4)) / 0.4 : 0.02
        lines.push({ name: f.name, text: `Charging · Station 0${from + 1}`, pct: Math.round(c * 100) })
      } else {
        const u = smooth((local - CHARGE) / (STEP - CHARGE))
        tmp.c.lerpVectors(tmp.a, tmp.b, 0.5).setY(2.6)
        tmp.curve.v0.copy(tmp.a); tmp.curve.v1.copy(tmp.c); tmp.curve.v2.copy(tmp.b)
        tmp.curve.getPoint(u, g.position)
        spins.current[k] = 1
        lines.push({ name: f.name, text: `En route · Station 0${to + 1}`, pct: null })
      }
      const yaw = Math.atan2(tmp.b.x - tmp.a.x, tmp.b.z - tmp.a.z)
      const dy = Math.atan2(Math.sin(yaw - g.rotation.y), Math.cos(yaw - g.rotation.y))
      g.rotation.y += dy * (1 - Math.exp(-4 * dt))
      g.rotation.x = local >= CHARGE ? 0.12 * Math.sin(((local - CHARGE) / (STEP - CHARGE)) * Math.PI) : 0
    })
    const key = lines.map((l) => l.text + l.pct).join('|')
    if (key !== last.current && networkStatus.onUpdate) {
      last.current = key
      networkStatus.onUpdate(lines)
    }
  })

  const links = useMemo(() => STATIONS.slice(1).map((p, i) => [v(STATIONS[i], 0.02), v(p, 0.02)] as [THREE.Vector3, THREE.Vector3]), [])

  return (
    <>
      {STATIONS.map((p, i) => (
        <Dock key={i} position={p} scale={S} charge={() => charge.current[i]} />
      ))}
      {FLIGHTS.map((_, k) => (
        <group key={k} ref={(el) => { if (el) drones.current[k] = el }} scale={S}>
          <Drone spin={() => spins.current[k]} />
        </group>
      ))}
      {links.map((pts, i) => (
        <Line key={i} points={pts} color="#4f8ff7" lineWidth={1.2} dashed dashSize={0.18} gapSize={0.14} transparent opacity={0.45} />
      ))}
    </>
  )
}

export default function NetworkScene({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 4.4, 10.5], fov: 34 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <fog attach="fog" args={['#0a0a0a', 9, 22]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 8, 5]} intensity={1.2} />
      <pointLight position={[-6, 3, -4]} intensity={30} color="#4f8ff7" />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={1.4} position={[0, 5, -6]} scale={[10, 3, 1]} color="#ffffff" />
        <Lightformer intensity={0.8} position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#cfe0ff" />
        <Lightformer intensity={0.8} position={[6, 2, 2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#ffffff" />
      </Environment>
      <Sim />
      <Grid
        args={[40, 40]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#18181b"
        sectionSize={2.5}
        sectionThickness={0.8}
        sectionColor="#1f2937"
        fadeDistance={20}
        fadeStrength={2}
        infiniteGrid
      />
    </Canvas>
  )
}
