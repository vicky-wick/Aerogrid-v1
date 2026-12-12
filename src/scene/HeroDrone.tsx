import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { Drone } from './Drone'
import { readyState } from '../lib/ready'

/** Shared with the hero: 0 at top of page → 1 when hero is scrolled away. */
export const heroScroll = { p: 0 }

const ease = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3)

function FlyingDrone() {
  const g = useRef<THREE.Group>(null)
  const start = useRef<number | null>(null)
  const mouse = useRef(new THREE.Vector2())

  useFrame((state, dt) => {
    const group = g.current
    if (!group) return
    // hold the drone off-screen until the loader has finished, then start the fly-in
    if (start.current === null) {
      if (!readyState.done) { group.position.set(9, 6, -28); return }
      start.current = state.clock.elapsedTime
    }
    const t = state.clock.elapsedTime - start.current
    const k = ease((t - 0.1) / 2.6) // entrance 0 → 1
    const s = heroScroll.p

    mouse.current.lerp(state.pointer, 1 - Math.exp(-2.5 * dt))
    const mx = mouse.current.x, my = mouse.current.y

    // cinematic fly-in: from far behind-right, banking, then settle into a hover
    const hoverY = Math.sin(t * 1.6) * 0.12 + Math.sin(t * 0.7) * 0.06
    const x = THREE.MathUtils.lerp(9, 0, k) + mx * 0.5 + Math.sin(t * 0.5) * 0.15
    // rest in the upper part of the hero, above the headline
    const vh = state.viewport.height, vw = state.viewport.width
    const restY = vh * (vw < 4 ? 0.29 : 0.28)
    const y = THREE.MathUtils.lerp(restY + 3, restY, k) + hoverY + s * vh * 0.9
    const z = THREE.MathUtils.lerp(-28, 0, k) + s * 2
    group.position.set(x, y, z)
    group.scale.setScalar(Math.min(0.62, vw * 0.17))

    // bank into the turn on arrival, then gentle sway + follow the pointer
    const bank = (1 - k) * 0.7
    group.rotation.z = bank + Math.sin(t * 0.9) * 0.05 - mx * 0.18
    group.rotation.x = 0.28 + (1 - k) * 0.25 + Math.cos(t * 1.1) * 0.035 - my * 0.12 - s * 0.4
    group.rotation.y = (1 - k) * -1.1 + Math.sin(t * 0.35) * 0.18 + mx * 0.35
  })

  return (
    <group ref={g}>
      <Drone spin={1.4} ledColor="#d6f66b" />
    </group>
  )
}

export default function HeroDrone({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 8], fov: 30 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => gl.setClearColor(0, 0)}
      eventSource={document.getElementById('root') ?? undefined}
      eventPrefix="client"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} color="#fff6e8" />
      <directionalLight position={[-4, -2, -3]} intensity={0.8} color="#7fb6ff" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[10, 4, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.5} position={[0, -4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 10, 1]} color="#8cc4ff" />
        <Lightformer form="ring" intensity={2} position={[-5, 1, -2]} scale={3} color="#d6f66b" />
      </Environment>
      <FlyingDrone />
    </Canvas>
  )
}
