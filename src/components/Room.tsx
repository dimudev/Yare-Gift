import React, { useLayoutEffect, useMemo, useRef } from 'react'
import { useEnvironment, useGLTF, useTexture } from '@react-three/drei'
import { useFrame, type ThreeElements, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'

interface RoomProps extends Omit<ThreeElements['primitive'], 'object'> {
  isNight?: boolean
  onSelectObject?: (objectName: string) => void
}

// 1. Mapa de teclas -> tus canciones favoritas en /public/sounds/
const PIANO_SOUNDS: Record<string, string> = {
  C1_Key_Pointer_Raycaster_Third: '/music/optimizados/Melanie Martinez - LIGHT SHOWER (Official Audio).mp3',
  'C#1_Key_Pointer_Raycaster_Third': '/sounds/cancion-2.mp3',
  D1_Key_Pointer_Raycaster_Third: '/music/The 1975 - Robbers (Official Video) (Explicit).mp3',
  'D#1_Key_Pointer_Raycaster_Third': '/sounds/cancion-4.mp3',
  E1_Key_Pointer_Raycaster_Third: '/sounds/cancion-5.mp3',
  F1_Key_Pointer_Raycaster_Third: '/sounds/cancion-6.mp3',
  'F#1_Key_Pointer_Raycaster_Third': '/sounds/cancion-7.mp3',
  G1_Key_Pointer_Raycaster_Third: '/sounds/cancion-8.mp3',
  'G#1_Key_Pointer_Raycaster_Third': '/sounds/cancion-9.mp3',
  A1_Key_Pointer_Raycaster_Third: '/sounds/cancion-10.mp3',
  'A#1_Key_Pointer_Raycaster_Third': '/sounds/cancion-11.mp3',
  B1_Key_Pointer_Raycaster_Third: '/sounds/cancion-12.mp3',
  // Si hay más teclas (C2, D2, etc.), agrégalas aquí con el nombre que salga en consola
}

export const Room: React.FC<RoomProps> = ({
  isNight = false,
  onSelectObject,
  ...props
}) => {
  const { scene } = useGLTF('/models/room.glb')
  const fansRef = useRef<THREE.Object3D[]>([])
  const isHoveringKeyRef = useRef(false)

  const chairRef = useRef<THREE.Object3D | null>(null)
  const chairInitialRotY = useRef<number>(0)

  // 2. Referencias para las teclas animadas y el reproductor de audio único
  const pressedKeysRef = useRef<
    Map<THREE.Object3D, { initialY: number; isDown: boolean }>
  >(new Map())
  const currentAudioRef = useRef<HTMLAudioElement | null>(null)

  const envMap = useEnvironment({
    path: '/skybox/',
    files: ['px.webp', 'nx.webp', 'py.webp', 'ny.webp', 'pz.webp', 'nz.webp'],
  })

  const dayTextures = useTexture({
    first: '/textures/first_texture_set_day.webp',
    second: '/textures/second_texture_set_day.webp',
    third: '/textures/third_texture_set_day.webp',
    fourth: '/textures/fourth_texture_set_day.webp',
  })

  const nightTextures = useTexture({
    first: '/textures/first_texture_set_night.webp',
    second: '/textures/second_texture_set_night.webp',
    third: '/textures/third_texture_set_night.webp',
    fourth: '/textures/fourth_texture_set_night.webp',
  })

  const HIDDEN_OBJECTS = useMemo(
    () => [
      'kirby',
      'fish',
      'work',
      'about',
      'contact',
      'hanging',
      'letter',
      'twitter',
      'github',
      'youtube',
    ],
    []
  )

  useLayoutEffect(() => {
    fansRef.current = []

    const active = isNight ? nightTextures : dayTextures

    Object.values(active).forEach((texture) => {
      texture.flipY = false
      texture.colorSpace = THREE.SRGBColorSpace
      texture.needsUpdate = true
    })

    const matFirst = new THREE.MeshBasicMaterial({ map: active.first })
    const matSecond = new THREE.MeshBasicMaterial({ map: active.second })
    const matThird = new THREE.MeshBasicMaterial({ map: active.third })
    const matFourth = new THREE.MeshBasicMaterial({ map: active.fourth })

    scene.traverse((child) => {
      const nodeName = child.name.toLowerCase()

      // 1. Ocultar objetos no deseados
      const shouldHide = HIDDEN_OBJECTS.some((hiddenName) =>
        nodeName.includes(hiddenName)
      )
      if (shouldHide) {
        child.visible = false
        return
      }

      // 2. Capturar ventiladores para animación
      if (nodeName.includes('computer_fan')) {
        fansRef.current.push(child)
      }

      // 3. Aplicar materiales a las mallas visibles
      if (child instanceof THREE.Mesh) {
        const currentMaterial = Array.isArray(child.material)
          ? child.material[0]
          : child.material

        const matName = currentMaterial?.name?.toLowerCase() ?? ''

        // Cristal del PC
        if (nodeName.includes('computer_glass')) {
          child.material = new THREE.MeshPhysicalMaterial({
            transmission: 0.85,
            opacity: 1,
            color: 0xffffff,
            metalness: 0,
            roughness: 0.08,
            ior: 3,
            thickness: 0.01,
            specularIntensity: 1,
            envMap: envMap,
            envMapIntensity: 1.1,
            depthWrite: false,
            specularColor: 0xffffff,
          })
          return
        }

        if (nodeName.includes('chair_top_fourth')) {
          chairRef.current = child
          chairInitialRotY.current = child.rotation.y
        }

        // Materiales horneados para el resto de la habitación
        if (matName.includes('first') || nodeName.includes('first')) {
          child.material = matFirst
        } else if (matName.includes('second') || nodeName.includes('second')) {
          child.material = matSecond
        } else if (matName.includes('third') || nodeName.includes('third')) {
          child.material = matThird
        } else if (matName.includes('fourth') || nodeName.includes('fourth')) {
          child.material = matFourth
        }
      }
    })
  }, [scene, isNight, dayTextures, nightTextures, HIDDEN_OBJECTS, envMap])

  useFrame((state, delta) => {
    fansRef.current.forEach((fan) => {
      const name = fan.name.toLowerCase()
      if (name.includes('fan_2') || name.includes('fan_4')) {
        fan.rotation.x += delta * 8
      } else {
        fan.rotation.y += delta * 8
      }
    })

    if (chairRef.current) {
      const speed = 0.5
      const amplitude = 0.35
      chairRef.current.rotation.y =
        chairInitialRotY.current + Math.sin(state.clock.elapsedTime * speed) * amplitude
    }

    // 3. Animación de hundimiento y regreso de las teclas del piano
    pressedKeysRef.current.forEach((keyState, mesh) => {
      const targetY = keyState.isDown
        ? keyState.initialY - 0.015
        : keyState.initialY
      mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetY, delta * 25)

      if (
        !keyState.isDown &&
        Math.abs(mesh.position.y - keyState.initialY) < 0.0001
      ) {
        mesh.position.y = keyState.initialY
        pressedKeysRef.current.delete(mesh)
      }
    })
  })

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    const clickedObject = e.object
    const clickedName = clickedObject?.name ?? ''
    console.log('Objeto clickeado:', clickedName)

    // 4. Detectar si se tocó una tecla del piano
    if (clickedName.includes('_Key_Pointer_Raycaster_Third')) {
      const existing = pressedKeysRef.current.get(clickedObject)
      const initialY = existing ? existing.initialY : clickedObject.position.y

      pressedKeysRef.current.set(clickedObject, { initialY, isDown: true })

      setTimeout(() => {
        const current = pressedKeysRef.current.get(clickedObject)
        if (current) {
          pressedKeysRef.current.set(clickedObject, { ...current, isDown: false })
        }
      }, 150)

      const soundPath = PIANO_SOUNDS[clickedName]
      if (soundPath) {
        if (!currentAudioRef.current) {
          currentAudioRef.current = new Audio()
        }
        const audio = currentAudioRef.current
        audio.pause()
        audio.src = soundPath
        audio.volume = 0.55
        audio.play().catch(() => {})
      }
      return
    }

    if (clickedName) {
      onSelectObject?.(clickedName)
    }
  }

  return (
<primitive
      object={scene}
      {...props}
      onClick={handleClick}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        const isKey = e.object.name.includes('_Key_Pointer_Raycaster_Third')
        if (isKey !== isHoveringKeyRef.current) {
          isHoveringKeyRef.current = isKey
          document.body.style.cursor = isKey ? 'pointer' : 'auto'
        }
      }}
      onPointerOut={() => {
        if (isHoveringKeyRef.current) {
          isHoveringKeyRef.current = false
          document.body.style.cursor = 'auto'
        }
      }}
    />
  )
}

useGLTF.preload('/models/room.glb')
export default Room