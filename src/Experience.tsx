import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, OrbitControls, useTexture } from '@react-three/drei'
import { Suspense, useEffect, useRef, useState, type ComponentRef } from 'react'
import * as THREE from 'three'
import { useControls } from 'leva'
import { Room } from './components/Room'
import Gift from './components/Gift'

interface ExperienceProps {
  isNight: boolean
  onSelectObject: (objectName: string) => void
}

interface BoundedControlsProps {
  cameraTarget: [number, number, number]
  isMobile: boolean
}

function InteractivePoster() {
  const texture = useTexture('/img/melanie.png', (loadedTexture) => {
    loadedTexture.colorSpace = THREE.SRGBColorSpace
    loadedTexture.needsUpdate = true
  })

  // Controles flotantes en pantalla (recuerda quitar useControls cuando fijes los valores)
  const { posX, posY, posZ, rotY, width, height } = useControls('Póster Pared', {
    posX: { value: -0.9, min: -10, max: 10, step: 0.01 },
    posY: { value: 4.34, min: 0, max: 10, step: 0.01 },
    posZ: { value: -4.2, min: -10, max: 10, step: 0.01 },
    rotY: { value: 0.06, min: -Math.PI, max: Math.PI, step: 0.01 },
    width: { value: 0.95, min: 0.1, max: 5, step: 0.05 },
    height: { value: 1.45, min: 0.1, max: 5, step: 0.05 },
  })

  return (
    <mesh position={[posX, posY, posZ]} rotation={[0, rotY, 0]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        map={texture}
        color="#f5ebe0"
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </mesh>
  )
}

function BoundedControls({ cameraTarget, isMobile }: BoundedControlsProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)

  useFrame(() => {
    if (!controlsRef.current) return

    const target = controlsRef.current.target
    target.y = Math.max(0.5, Math.min(target.y, 4.5))
    target.x = Math.max(-2.5, Math.min(target.x, 2.5))
    target.z = Math.max(-2.5, Math.min(target.z, 2.5))
  })

  return (
    <OrbitControls
      ref={controlsRef}
      key={isMobile ? 'mobile' : 'desktop'}
      target={cameraTarget}
      minDistance={5}
      maxDistance={45}
      minPolarAngle={0}
      maxPolarAngle={Math.PI / 2}
      minAzimuthAngle={0}
      maxAzimuthAngle={Math.PI / 2}
      enableDamping
      dampingFactor={0.05}
      screenSpacePanning
      makeDefault
    />
  )
}

const Experience = ({ isNight, onSelectObject }: ExperienceProps) => {
  const [isMobile, setIsMobile] = useState<boolean>(false)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const cameraPosition: [number, number, number] = isMobile
    ? [29.567, 14.018, 31.37]
    : [17.491, 9.108, 17.85]

  const cameraTarget: [number, number, number] = isMobile
    ? [-0.082, 3.311, -0.743]
    : [0.462, 1.971, -0.83]

  return (
    <Canvas
      style={{ width: '100vw', height: '100vh' }}
      camera={{
        fov: 35,
        near: 0.1,
        far: 200,
        position: cameraPosition,
      }}
      flat
    >
      <color attach="background" args={['#D9CAD1']} />

      <Suspense fallback={null}>
        <ambientLight color="#ffffff" intensity={0.6} />

        <directionalLight
          castShadow
          position={[7, 9, 4]}
          color="#ffffff"
          intensity={0.8}
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0001}
        />

<Environment
  path="/skybox/"
  files={['px.webp', 'nx.webp', 'py.webp', 'ny.webp', 'pz.webp', 'nz.webp']}
  environmentIntensity={0.4}
/>

        <Room isNight={isNight} onSelectObject={onSelectObject} />
      <Gift isNight={isNight} onOpenLetter={() => onSelectObject?.('birthday_gift')} />        
  <InteractivePoster />

        <BoundedControls cameraTarget={cameraTarget} isMobile={isMobile} />
      </Suspense>
    </Canvas>
  )
}

export default Experience