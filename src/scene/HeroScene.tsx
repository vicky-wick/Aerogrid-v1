import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { Drone } from './Drone'
import { Dock } from './Dock'

/** Status listener (DOM caption) — updated from the render loop without React re-renders. */
export const heroStatus = { onUpdate: null as null | ((phase: number, charge: number) => void) }

const CYCLE = 12 // seconds
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const seg = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a)))

function Loop() {
  const drone = useRef<THREE.Group>(null)
  const st = useRef({ charge: 0, spin: 1, lastPhase: -1, lastPct: -1 })
  const start = useMemo(() => new THREE.Vector3(1.6, 5.2, -1.2), [])
  const docked = useMemo(() => new THREE.Vector3(0, 0.9, 0), [])
  const end = useMemo(() => new THREE.Vector3(-1.8, 5.4, -1), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime % CYCLE
    const approach = seg(t, 0, 3.6) // descend onto the pad
    const charge = seg(t, 4, 8) // charging
    const depart = seg(t, 8.6, 11.6) // lift off
    const g = drone.current
    if (g) {
      if (t < 8.6) g.position.lerpVectors(start, docked, approach)
      else g.position.lerpVectors(docked, end, depart)
      const airborne = t < 3.6 ? 1 - approach : depart
      g.position.y += Math.sin(state.clock.elapsedTime * 1.6) * 0.06 * airborne
      g.rotation.set(0.06 * airborne, t < 8.6 ? -0.6 * (1 - approach) : 0.5 * depart, -0.05 * airborne)
    }
    st.current.charge = t > 8.6 ? 1 - seg(t, 8.6, 9.6) : charge
    st.current.spin = t < 3.6 ? 1 : t < 4.4 ? 1 - seg(t, 3.6, 4.4) * 0.95 : t < 8.2 ? 0.05 : 0.05 + seg(t, 8.2, 8.8) * 0.95

    const phase = t < 3.8 ? 0 : t < 8.2 ? 1 : 2
    const pct = Math.round(t > 8.2 ? 100 : charge * 100)
    if (heroStatus.onUpdate && (phase !== st.current.lastPhase || pct !== st.current.lastPct)) {
      st.current.lastPhase = phase
      st.current.lastPct = pct
      heroStatus.onUpdate(phase, pct)
    }
  })

  return (
    <>
      <group ref={drone}>
        <Drone spin={() => st.current.spin} />
      </group>
      <Dock charge={() => st.current.charge} />
    </>
  )
}

export function GroundShadow({ size = 5.2 }: { size?: number }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(120,160,230,0.10)')
    g.addColorStop(1, 'rgba(15,30,60,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 0]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  )
}

export default function HeroScene({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [6, 3.5, 6.4], fov: 32 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance' }}
      onCreated={({ camera, gl }) => { gl.setClearColor(0x000000, 0); camera.lookAt(0, 1.1, 0) }}
    >
      <ambientLight intensity={0.45} />
      <pointLight position={[-4, 3, -3]} intensity={18} color="#4f8ff7" />
      <directionalLight position={[4, 8, 5]} intensity={1.3} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={1.6} position={[0, 5, -6]} scale={[10, 3, 1]} color="#ffffff" />
        <Lightformer intensity={1} position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#dbe7fb" />
        <Lightformer intensity={1} position={[6, 2, 2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#ffffff" />
      </Environment>
      <Loop />
      <GroundShadow />
    </Canvas>
  )
}
