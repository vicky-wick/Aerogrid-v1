import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

type Props = JSX.IntrinsicElements['group'] & {
  /** 0..1 charge glow, or a getter for per-frame values */
  charge?: number | (() => number)
  /** 0..1 exploded view, or a getter */
  explode?: number | (() => number)
  highlight?: string | null
  tactical?: boolean
}

const HL = new THREE.Color('#4f8ff7')

const val = (v: number | (() => number) | undefined) => (typeof v === 'function' ? v() : v ?? 0)

/** Conceptual autonomous docking & charging station. */
export function Dock({ charge = 0, explode = 0, highlight = null, tactical = false, ...rest }: Props) {
  const rings = useRef<THREE.Mesh[]>([])
  const ringMats = useRef<THREE.MeshStandardMaterial[]>([])
  const pad = useRef<THREE.Group>(null)
  const lid = useRef<THREE.Group>(null)
  const core = useRef<THREE.Group>(null)
  const contacts = useRef<THREE.Group>(null)

  const shell = tactical ? '#4a5233' : '#e9eef4'
  const body = tactical ? '#2a301c' : '#2a2f38'
  const glow = tactical ? '#a3b35c' : '#45c35b'

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const c = val(charge)
    const e = val(explode)
    ringMats.current.forEach((m, i) => {
      if (!m) return
      const pulse = 0.5 + 0.5 * Math.sin(t * 3 - i * 0.9)
      m.emissiveIntensity = 0.15 + c * (0.6 + pulse * 0.8)
      m.opacity = 0.35 + c * 0.65
    })
    rings.current.forEach((r, i) => {
      if (r) r.rotation.z = t * (0.2 + i * 0.15) * (i % 2 ? -1 : 1)
    })
    if (lid.current) lid.current.position.y = 0.55 + e * 1.3
    if (pad.current) pad.current.position.y = 0.42 + e * 0.75
    if (contacts.current) contacts.current.position.y = 0.48 + e * 0.95
    if (core.current) core.current.position.y = e * 0.15
  })

  // subtle blue tint on the selected subsystem (not a full recolour)
  const hl = (key: string, base: string) => (highlight === key ? new THREE.Color(base).lerp(HL, 0.35).getStyle() : base)
  const hlE = (key: string) => (highlight === key ? 0.6 : 0)

  return (
    <group {...rest}>
      {/* base plinth (weatherproof enclosure) */}
      <group ref={core}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.95, 2.15, 0.36, 6]} />
          <meshStandardMaterial color={hl('enclosure', body)} emissive="#4f8ff7" emissiveIntensity={hlE('enclosure') * 0.25} metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.37, 0]}>
          <cylinderGeometry args={[1.98, 1.98, 0.04, 6]} />
          <meshStandardMaterial color={shell} metalness={0.7} roughness={0.25} />
        </mesh>
        {/* solar / power module */}
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[2.3, 2.3, 0.1, 6]} />
          <meshStandardMaterial color={hl('power', '#3a3f48')} emissive="#4f8ff7" emissiveIntensity={hlE('power') * 0.3} metalness={0.4} roughness={0.6} />
        </mesh>
      </group>

      {/* landing pad with alignment funnel */}
      <group ref={pad} position={[0, 0.42, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[1.6, 1.7, 0.08, 64]} />
          <meshStandardMaterial color={hl('alignment', '#1d2129')} emissive="#4f8ff7" emissiveIntensity={hlE('alignment') * 0.3} metalness={0.5} roughness={0.3} />
        </mesh>
        {/* landing marker H */}
        <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.95, 1.0, 64]} />
          <meshBasicMaterial color={glow} transparent opacity={0.6} />
        </mesh>
        {/* charging rings */}
        {[0.55, 0.8, 1.25, 1.45].map((r, i) => (
          <mesh
            key={r}
            position={[0, 0.05 + i * 0.004, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            ref={(el) => { if (el) rings.current[i] = el }}
          >
            <ringGeometry args={[r, r + 0.035, 64, 1, 0, Math.PI * (i % 2 ? 1.6 : 1.85)]} />
            <meshStandardMaterial
              ref={(m) => { if (m) ringMats.current[i] = m }}
              color={glow}
              emissive={glow}
              emissiveIntensity={0.3}
              transparent
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* conductive contacts */}
      <group ref={contacts} position={[0, 0.48, 0]}>
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x, 0, -0.2]}>
            <boxGeometry args={[0.1, 0.03, 0.34]} />
            <meshStandardMaterial
              color={highlight === 'connector' ? '#fde68a' : '#d4a94b'}
              emissive="#f59e0b"
              emissiveIntensity={highlight === 'connector' ? 2 : 0.2}
              metalness={1}
              roughness={0.15}
            />
          </mesh>
        ))}
      </group>

      {/* guide arms / enclosure lid frame */}
      <group ref={lid} position={[0, 0.55, 0]}>
        {Array.from({ length: 3 }).map((_, i) => {
          const a = (i / 3) * Math.PI * 2
          return (
            <group key={i} rotation={[0, a, 0]}>
              <mesh position={[1.75, 0.35, 0]}>
                <boxGeometry args={[0.1, 0.8, 0.24]} />
                <meshStandardMaterial color={hl('enclosure', shell)} metalness={0.6} roughness={0.3} />
              </mesh>
              <mesh position={[1.55, 0.72, 0]} rotation={[0, 0, 0.6]}>
                <boxGeometry args={[0.5, 0.07, 0.2]} />
                <meshStandardMaterial color={shell} metalness={0.6} roughness={0.3} />
              </mesh>
              <mesh position={[1.69, 0.1, 0]}>
                <boxGeometry args={[0.02, 0.3, 0.12]} />
                <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={2} toneMapped={false} />
              </mesh>
            </group>
          )
        })}
      </group>

    </group>
  )
}
