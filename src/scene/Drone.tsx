import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

type Props = JSX.IntrinsicElements['group'] & {
  variant?: 'commercial' | 'tactical'
  spin?: number | (() => number) // propeller speed multiplier
  ledColor?: string
}

const ARM_ANGLES = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]

/** Conceptual quadcopter built from primitives — not a representation of a real AeroGrid product. */
export function Drone({ variant = 'commercial', spin = 1, ledColor = '#1a5fc9', ...rest }: Props) {
  const props = useRef<THREE.Group[]>([])
  const led = useRef<THREE.MeshStandardMaterial>(null)

  const shell = variant === 'tactical' ? '#4b5232' : '#f3f6fa'
  const dark = variant === 'tactical' ? '#1f2416' : '#1b2433'
  const accent = variant === 'tactical' ? '#a3b35c' : ledColor

  const blur = useRef<THREE.MeshBasicMaterial[]>([])
  useFrame((state, dt) => {
    const sp = typeof spin === 'function' ? spin() : spin
    blur.current.forEach((m) => { if (m) m.opacity = 0.06 * sp })
    props.current.forEach((p, i) => {
      if (p) p.rotation.y += (i % 2 ? -1 : 1) * dt * 38 * sp
    })
    if (led.current) {
      led.current.emissiveIntensity = 1.2 + Math.sin(state.clock.elapsedTime * 3) * 0.4
    }
  })

  return (
    <group {...rest}>
      {/* fuselage */}
      <RoundedBox args={[0.9, 0.26, 1.25]} radius={0.12} smoothness={4} castShadow>
        <meshStandardMaterial color={shell} metalness={0.35} roughness={0.32} />
      </RoundedBox>
      <RoundedBox args={[0.62, 0.12, 0.9]} radius={0.05} position={[0, 0.17, -0.05]} castShadow>
        <meshStandardMaterial color={dark} metalness={0.6} roughness={0.25} />
      </RoundedBox>
      {/* top LED strip */}
      <mesh position={[0, 0.24, 0.1]}>
        <boxGeometry args={[0.42, 0.015, 0.06]} />
        <meshStandardMaterial ref={led} color={accent} emissive={accent} emissiveIntensity={2} toneMapped={false} />
      </mesh>
      {/* nose sensor */}
      <mesh position={[0, -0.02, 0.64]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.06, 24]} />
        <meshStandardMaterial color="#0b1220" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* gimbal camera */}
      <group position={[0, -0.22, 0.38]}>
        <mesh>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial color={dark} metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.01, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.04, 24]} />
          <meshStandardMaterial color="#0e7490" emissive="#0891b2" emissiveIntensity={0.6} metalness={1} roughness={0.05} />
        </mesh>
      </group>
      {/* battery pack + charge contacts on belly */}
      <mesh position={[0, -0.16, -0.2]}>
        <boxGeometry args={[0.5, 0.08, 0.5]} />
        <meshStandardMaterial color={dark} metalness={0.5} roughness={0.4} />
      </mesh>
      {[-0.14, 0.14].map((x) => (
        <mesh key={x} position={[x, -0.205, -0.2]}>
          <boxGeometry args={[0.08, 0.01, 0.3]} />
          <meshStandardMaterial color="#d4a94b" metalness={1} roughness={0.2} />
        </mesh>
      ))}

      {/* arms, motors, propellers */}
      {ARM_ANGLES.map((a, i) => {
        const x = Math.cos(a) * 1.05
        const z = Math.sin(a) * 1.05
        return (
          <group key={i}>
            <mesh position={[x / 2, 0.02, z / 2]} rotation={[0, -a, 0]} castShadow>
              <boxGeometry args={[1.05, 0.07, 0.11]} />
              <meshStandardMaterial color={dark} metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[x, 0.08, z]} castShadow>
              <cylinderGeometry args={[0.11, 0.13, 0.18, 24]} />
              <meshStandardMaterial color={shell} metalness={0.6} roughness={0.25} />
            </mesh>
            <mesh position={[x, -0.02, z]}>
              <cylinderGeometry args={[0.03, 0.03, 0.04, 12]} />
              <meshStandardMaterial
                color={i < 2 ? accent : '#ef4444'}
                emissive={i < 2 ? accent : '#ef4444'}
                emissiveIntensity={1.5}
                toneMapped={false}
              />
            </mesh>
            <group position={[x, 0.2, z]} ref={(el) => { if (el) props.current[i] = el }}>
              <mesh rotation={[0, 0, 0.06]}>
                <boxGeometry args={[0.95, 0.012, 0.08]} />
                <meshStandardMaterial color="#0f172a" metalness={0.3} roughness={0.4} transparent opacity={0.85} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.05, 0.05, 0.05, 16]} />
                <meshStandardMaterial color="#94a3b8" metalness={1} roughness={0.2} />
              </mesh>
            </group>
            {/* prop blur disc */}
            <mesh position={[x, 0.2, z]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.5, 40]} />
              <meshBasicMaterial ref={(m) => { if (m) blur.current[i] = m }} color="#64748b" transparent opacity={0.06} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )
      })}

      {/* landing skids */}
      {[-0.36, 0.36].map((x) => (
        <group key={x} position={[x, -0.38, -0.05]}>
          <mesh>
            <boxGeometry args={[0.04, 0.03, 1.05]} />
            <meshStandardMaterial color={dark} metalness={0.6} roughness={0.3} />
          </mesh>
          {[-0.3, 0.3].map((z) => (
            <mesh key={z} position={[0, 0.12, z]}>
              <boxGeometry args={[0.03, 0.24, 0.03]} />
              <meshStandardMaterial color={dark} metalness={0.6} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
