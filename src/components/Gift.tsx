import React, { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ContactShadows, useGLTF } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'

interface GiftProps {
  isNight?: boolean
  onOpenLetter?: () => void
}

const GIFT_POS: [number, number, number] = [-0.70, 1.26, 1.12]
const GIFT_SCALE = 0.38
const GIFT_ROT_Y = 0

export const Gift: React.FC<GiftProps> = ({ isNight = false, onOpenLetter }) => {
  const { scene } = useGLTF('/models/gift_yare.glb')
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)

  const targetScaleVec = useMemo(() => new THREE.Vector3(), [])

useLayoutEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        // --- ACTIVAR SOMBRAS REALES ---
        child.castShadow = true
        child.receiveShadow = true

        if (child.material) {
          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material]

          materials.forEach((material) => {
            const mat = material as THREE.MeshStandardMaterial
            if (!mat.isMeshStandardMaterial) return

            if (!mat.userData.originalColor) {
              mat.userData.originalColor = mat.color.clone()
            }

            mat.color.copy(mat.userData.originalColor)

            if (isNight) {
              mat.color.multiply(new THREE.Color('#6b5b95'))
              mat.envMapIntensity = 0.2
              mat.emissive.set('#000000')
              mat.emissiveIntensity = 0
            } else {
              mat.envMapIntensity = 1.4
              mat.emissive.copy(mat.userData.originalColor)
              mat.emissiveIntensity = 0.35
            }

            mat.roughness = 0.95
            mat.metalness = 0
            mat.needsUpdate = true
          })
        }
      }
    })
  }, [scene, isNight])

  useFrame((state, delta) => {
    if (!groupRef.current) return

    const nextScale = hovered ? GIFT_SCALE * 1.08 : GIFT_SCALE
    targetScaleVec.setScalar(nextScale)
    groupRef.current.scale.lerp(targetScaleVec, delta * 12)

    const targetY = hovered ? Math.sin(state.clock.elapsedTime * 5) * 0.012 + 0.015 : 0
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      delta * 10
    )
  })

  return (
    <group position={GIFT_POS}>
      <ContactShadows
        frames={1}
        position={[0, 0.004, 0]}
        opacity={isNight ? 0.65 : 0.4}
        scale={1.6}
        blur={2.4}
        far={1}
        color={isNight ? '#1a102e' : '#4a3525'}
      />

      <group
        ref={groupRef}
        scale={GIFT_SCALE}
        rotation={[0, GIFT_ROT_Y, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation()
          onOpenLetter?.()
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
      >
        <primitive object={scene} />
      </group>
    </group>
  )
}

useGLTF.preload('/models/gift_yare.glb')
export default Gift