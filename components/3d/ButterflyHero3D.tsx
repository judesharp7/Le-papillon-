'use client'

import { Component, Suspense, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import { CANVAS_DPR, prefersReducedMotion } from '@/lib/motion'
import { ButterflyFallback } from './ButterflyFallback'

class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function useWingShape() {
  return useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0.12)
    shape.bezierCurveTo(0.45, 1.15, 1.65, 1.25, 1.55, 0.42)
    shape.bezierCurveTo(1.5, 0.05, 0.85, 0.02, 0.32, -0.08)
    shape.bezierCurveTo(1.15, -0.2, 1.35, -0.95, 0.85, -1.15)
    shape.bezierCurveTo(0.35, -1.32, 0.05, -0.55, 0, -0.24)
    shape.closePath()
    return shape
  }, [])
}

function ButterflyMesh({ reduced, lowPower }: { reduced: boolean; lowPower: boolean }) {
  const root = useRef<THREE.Group>(null)
  const left = useRef<THREE.Group>(null)
  const right = useRef<THREE.Group>(null)
  const wing = useWingShape()

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const flap = reduced ? 0.35 : Math.sin(t * 3.1) * 0.62
    if (left.current) left.current.rotation.y = flap
    if (right.current) right.current.rotation.y = -flap
    if (root.current) {
      root.current.rotation.y = reduced ? 0 : state.pointer.x * 0.35
      root.current.rotation.x = reduced ? 0 : -state.pointer.y * 0.18
      root.current.position.y = reduced ? 0 : Math.sin(t * 1.1) * 0.12
      root.current.rotation.z += delta * (reduced ? 0 : 0.04)
    }
  })

  return (
    <group ref={root} scale={1.15}>
      {/* Left wing — violet emissive */}
      <group ref={left}>
        <mesh>
          <shapeGeometry args={[wing, 2]} />
          <meshStandardMaterial
            color="#6c63ff"
            emissive="#6c63ff"
            emissiveIntensity={0.7}
            roughness={0.35}
            metalness={0.25}
            side={THREE.DoubleSide}
            flatShading
          />
        </mesh>
      </group>
      {/* Right wing — cyan emissive */}
      <group ref={right} scale={[-1, 1, 1]}>
        <mesh>
          <shapeGeometry args={[wing, 2]} />
          <meshStandardMaterial
            color="#48c6ef"
            emissive="#48c6ef"
            emissiveIntensity={0.6}
            roughness={0.35}
            metalness={0.25}
            side={THREE.DoubleSide}
            flatShading
          />
        </mesh>
      </group>
      {/* Body */}
      <mesh rotation={[Math.PI / 2.5, 0, 0]}>
        <capsuleGeometry args={[0.075, 0.72, 3, 6]} />
        <meshStandardMaterial color="#e0e6ff" emissive="#a89fff" emissiveIntensity={0.3} flatShading />
      </mesh>
      {/* Antennae */}
      <mesh position={[-0.11, 0.62, 0]} rotation={[0, 0, 0.35]}>
        <cylinderGeometry args={[0.012, 0.012, 0.42, 4]} />
        <meshBasicMaterial color="#b39ddb" />
      </mesh>
      <mesh position={[0.11, 0.62, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.012, 0.012, 0.42, 4]} />
        <meshBasicMaterial color="#80deea" />
      </mesh>
      {!lowPower && !reduced && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.6} luminanceThreshold={0.32} mipmapBlur />
        </EffectComposer>
      )}
    </group>
  )
}

function Scene({ reduced, lowPower }: { reduced: boolean; lowPower: boolean }) {
  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[3, 3, 4]} intensity={1.4} color="#6c63ff" />
      <pointLight position={[-3, -1, 3]} intensity={1.1} color="#48c6ef" />
      <SceneErrorBoundary onError={() => {}}>
        <Suspense fallback={null}>
          <Environment preset="night" />
        </Suspense>
      </SceneErrorBoundary>
      <ButterflyMesh reduced={reduced} lowPower={lowPower} />
    </>
  )
}

/** Client-only low-poly butterfly with PerformanceMonitor-driven 2D SVG fallback. */
export default function ButterflyHero3D({ size = 260 }: { size?: number }) {
  const reduced =
    typeof window !== 'undefined' &&
    (prefersReducedMotion() || window.matchMedia('(pointer: coarse)').matches)
  const [lowPower, setLowPower] = useState(false)

  if (reduced || lowPower) {
    return (
      <div style={{ width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ButterflyFallback size={size * 0.85} />
      </div>
    )
  }

  return (
    <div style={{ width: size, height: size, position: 'relative' }}>
      <Canvas
        dpr={CANVAS_DPR}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => gl.setClearAlpha(0)}
      >
        <PerformanceMonitor
          onDecline={() => setLowPower(true)}
          onFallback={() => setLowPower(true)}
        >
          <Scene reduced={reduced} lowPower={lowPower} />
        </PerformanceMonitor>
      </Canvas>
    </div>
  )
}
