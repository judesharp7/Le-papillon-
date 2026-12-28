'use client'

import { Suspense, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import type { MotionValue } from 'framer-motion'
import {
  BASE_DISTORTION,
  CANVAS_DPR,
  MAX_DISTORTION,
  VELOCITY_DISTORTION,
  prefersReducedMotion,
} from '@/lib/motion'
import { useScrollMotion } from '@/components/motion/SmoothScrollProvider'

const ORB_COLORS = ['#6c63ff', '#48c6ef', '#ff6b9d', '#b39ddb', '#80deea']

interface OrbSpec {
  position: [number, number, number]
  radius: number
  color: string
  speed: number
}

function Orb({
  spec,
  velocity,
  reduced,
}: {
  spec: OrbSpec
  velocity: MotionValue<number>
  reduced: boolean
}) {
  const matRef = useRef<any>(null)
  const meshRef = useRef<any>(null)

  useFrame((state, delta) => {
    if (reduced) return
    const v = Math.min(Math.abs(velocity.get() || 0), 60)
    const target = Math.min(MAX_DISTORTION, BASE_DISTORTION + v * VELOCITY_DISTORTION)
    if (matRef.current) {
      matRef.current.distort += (target - matRef.current.distort) * Math.min(1, delta * 8)
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * spec.speed
      meshRef.current.rotation.z += delta * spec.speed * 0.35
    }
    // Subtle pointer-driven camera parallax
    const { camera } = state
    camera.position.x += (state.pointer.x * 0.55 - camera.position.x) * Math.min(1, delta * 2.5)
    camera.position.y += (state.pointer.y * 0.35 - camera.position.y) * Math.min(1, delta * 2.5)
    camera.lookAt(0, 0, 0)
  })

  return (
    <Float speed={reduced ? 0 : 1.2} rotationIntensity={0.2} floatIntensity={0.5}>
      <mesh ref={meshRef} position={spec.position}>
        <icosahedronGeometry args={[spec.radius, 2]} />
        <MeshDistortMaterial
          ref={matRef}
          color={spec.color}
          emissive={spec.color}
          emissiveIntensity={0.35}
          roughness={0.25}
          metalness={0.15}
          transparent
          opacity={0.72}
          distort={BASE_DISTORTION}
          speed={reduced ? 0 : 1.6}
        />
      </mesh>
    </Float>
  )
}

function Scene({
  velocity,
  reduced,
  lowPower,
}: {
  velocity: MotionValue<number>
  reduced: boolean
  lowPower: boolean
}) {
  const orbs = useMemo<OrbSpec[]>(() => {
    const count = lowPower ? 5 : 10
    return Array.from({ length: count }, (_, i) => ({
      position: [
        Math.sin(i * 1.9) * (2.2 + (i % 3) * 0.8),
        Math.cos(i * 1.3) * (1.4 + (i % 2) * 0.7),
        -1.2 - (i % 4) * 1.1,
      ] as [number, number, number],
      radius: 0.28 + (i % 4) * 0.12,
      color: ORB_COLORS[i % ORB_COLORS.length],
      speed: 0.12 + (i % 3) * 0.08,
    }))
  }, [lowPower])

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[3, 3, 4]} intensity={1.5} color="#6c63ff" />
      <pointLight position={[-3, -2, 3]} intensity={1.2} color="#48c6ef" />
      {orbs.map((spec, i) => (
        <Orb key={i} spec={spec} velocity={velocity} reduced={reduced} />
      ))}
      {!lowPower && !reduced && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.45} luminanceThreshold={0.4} mipmapBlur />
        </EffectComposer>
      )}
    </>
  )
}

/** Client-only floating brand orbs; distortion reacts to scroll velocity. */
export default function FloatingProducts() {
  const { velocity, reducedMotion } = useScrollMotion()
  const [lowPower, setLowPower] = useState(false)
  const reduced = reducedMotion || (typeof window !== 'undefined' && prefersReducedMotion())

  return (
    <Canvas
      dpr={CANVAS_DPR}
      camera={{ position: [0, 0, 7], fov: 48 }}
      frameloop={reduced ? 'demand' : 'always'}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <PerformanceMonitor onDecline={() => setLowPower(true)}>
        <Suspense fallback={null}>
          <Scene velocity={velocity} reduced={reduced} lowPower={lowPower} />
        </Suspense>
      </PerformanceMonitor>
    </Canvas>
  )
}
