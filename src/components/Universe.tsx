import { Canvas } from '@react-three/fiber'
import { Float, Stars } from '@react-three/drei'
import { Component, Suspense, useMemo, type ReactNode } from 'react'

class GraphicsFallback extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function CelestialPair({ scene }: { scene: number }) {
  const isStorm = scene === 2
  const isTogether = scene === 1 || scene === 3 || scene >= 5
  return (
    <group position={[0, -0.28, -1.6]}>
      <Float speed={0.35} rotationIntensity={0.08} floatIntensity={0.16}>
        <mesh position={isTogether ? [-0.34, 0.02, 0] : [-0.68, 0.04, 0]}>
          <sphereGeometry args={[0.43, 48, 48]} />
          <meshStandardMaterial color={scene >= 4 ? '#e6c791' : '#7686ad'} roughness={0.72} metalness={0.14} emissive="#b6a2d8" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={isTogether ? [0.34, -0.01, -0.18] : [0.68, -0.08, -0.18]}>
          <sphereGeometry args={[0.29, 40, 40]} />
          <meshStandardMaterial color={scene >= 4 ? '#eb9ebd' : '#b6a2d8'} roughness={0.66} metalness={0.16} emissive={isStorm ? '#b6a2d8' : '#b6a2d8'} emissiveIntensity={0.42} />
        </mesh>
        <mesh rotation={[1.26, 0.08, -0.28]} position={[isTogether ? 0 : 0.12, 0.01, -0.02]}>
          <torusGeometry args={[0.73, 0.012, 8, 120]} />
          <meshBasicMaterial color="#e6c791" transparent opacity={0.45} />
        </mesh>
      </Float>
    </group>
  )
}

function SpaceScene({ scene }: { scene: number }) {
  const count = typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches ? 2200 : 5200
  const dust = useMemo(() => {
    const positions = new Float32Array(180 * 3)
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = (Math.random() - 0.5) * 11
      positions[i + 1] = (Math.random() - 0.5) * 7
      positions[i + 2] = (Math.random() - 0.5) * 8
    }
    return positions
  }, [])
  return (
    <>
      <color attach="background" args={['#07101f']} />
      <fog attach="fog" args={['#07101f', 8, 18]} />
      <ambientLight intensity={0.72} />
      <pointLight position={[-4, 2, 3]} color="#b6a2d8" intensity={21} distance={10} />
      <pointLight position={[4, -1, 2]} color={scene >= 3 ? '#eb9ebd' : '#e6c791'} intensity={17} distance={9} />
      <Stars radius={90} depth={54} count={count} factor={3.6} saturation={0.15} fade speed={0.16} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust, 3]} count={dust.length / 3} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial color="#e9d9cc" size={0.025} transparent opacity={0.62} sizeAttenuation />
      </points>
      <CelestialPair scene={scene} />
      <mesh position={[0, 0, -5]}>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshBasicMaterial color={scene === 2 ? '#b6a2d8' : '#b6a2d8'} transparent opacity={0.045} />
      </mesh>
    </>
  )
}

function Silhouettes({ pose }: { pose: string }) {
  return (
    <div className={`silhouettes silhouette-${pose}`} aria-hidden="true">
      <svg viewBox="0 0 240 200" role="presentation">
        <defs>
          <linearGradient id="figureGlow" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#e6c791" />
            <stop offset="1" stopColor="#b6a2d8" />
          </linearGradient>
        </defs>
        <ellipse cx="119" cy="182" rx="76" ry="6" fill="#b6a2d8" opacity=".2" />
        <g fill="url(#figureGlow)" opacity=".9">
          <circle cx="86" cy="50" r="12" />
          <path d="M74 68 Q86 61 98 68 L107 116 Q104 125 94 122 L99 167 L83 167 L78 123 L71 167 L57 167 L66 115 Q61 87 74 68Z" />
          <path d="M75 78 Q61 86 56 111 L61 115 Q72 102 79 94Z" />
          <circle cx="151" cy="54" r="11" fill="#eb9ebd" />
          <path d="M139 70 Q151 64 163 71 Q172 93 166 119 L177 166 L162 166 L150 126 L140 166 L125 166 L136 115 Q128 93 139 70Z" fill="#eb9ebd" />
          <path d="M140 80 Q124 87 111 104 L115 109 Q135 101 148 94Z" fill="#eb9ebd" />
          <path d="M96 83 Q111 83 128 93 L123 98 Q109 94 99 97Z" />
        </g>
        {pose === 'apart' && <path d="M102 96 Q118 84 132 94" stroke="#e6c791" strokeWidth="1.4" strokeDasharray="2 5" fill="none" opacity=".55" />}
      </svg>
    </div>
  )
}

export function Universe({ scene, pose }: { scene: number; pose: string }) {
  const fallback = <div className="cosmos-fallback" aria-hidden="true"><span className="fallback-planet" /><span className="fallback-moon" /></div>
  return (
    <div className="universe" aria-hidden="true">
      <GraphicsFallback fallback={fallback}>
        <Canvas dpr={[1, 1.4]} camera={{ position: [0, 0, 7], fov: 46 }} gl={{ antialias: false, alpha: false, powerPreference: 'low-power' }}>
          <Suspense fallback={null}><SpaceScene scene={scene} /></Suspense>
        </Canvas>
      </GraphicsFallback>
      <div className="nebula nebula-one" />
      <div className="nebula nebula-two" />
      <div className="horizon-glow" />
      {pose !== 'none' && <Silhouettes pose={pose} />}
      <div className="universe-vignette" />
    </div>
  )
}
