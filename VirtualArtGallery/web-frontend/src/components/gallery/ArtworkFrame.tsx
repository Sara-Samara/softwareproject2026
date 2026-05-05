import { useRef, useState, useEffect } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import type { Artwork } from '@/types'

interface ArtworkFrameProps {
  artwork: Artwork
  onClick: () => void
  isSelected?: boolean
}

// لازم يكون أكبر من عمق الإطار
const WALL_OFFSET = 0.12

/**
 * نحسب اتجاه الإزاحة حسب موقع الجدار (مش rotation)
 */
function getOffsetPosition(
  x: number,
  y: number,
  z: number
): [number, number, number] {
  // Front wall
  if (z > 9) return [x, y, z - WALL_OFFSET]

  // Back wall
  if (z < -9) return [x, y, z + WALL_OFFSET]

  // Right wall
  if (x > 9) return [x - WALL_OFFSET, y, z]

  // Left wall
  if (x < -9) return [x + WALL_OFFSET, y, z]

  return [x, y, z]
}

export default function ArtworkFrame({
  artwork,
  onClick,
  isSelected = false
}: ArtworkFrameProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  const imageUrl = artwork.imageUrl || '/placeholder.jpg'

  // ✔️ بدون try/catch
  const texture = useTexture(imageUrl)

  useEffect(() => {
    if (texture) {
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = 4
      texture.needsUpdate = true
    }
  }, [texture])

  // أبعاد الصورة
  const imgW = texture?.image?.width ?? 1
  const imgH = texture?.image?.height ?? 1
  const asp = imgW / imgH

  const fH = asp >= 1 ? 1.6 / asp : 1.6
  const fW = asp >= 1 ? 1.6 : 1.6 * asp

  // القيم الأصلية
  const posX = artwork.positionX ?? 0
  const posY = artwork.positionY ?? 1.7
  const posZ = artwork.positionZ ?? 0

  const rotX = artwork.rotationX ?? 0
  const rotY = artwork.rotationY ?? 0
  const rotZ = artwork.rotationZ ?? 0

  // ✨ الإزاحة الصحيحة
  const [ox, oy, oz] = getOffsetPosition(posX, posY, posZ)

  return (
    <group
      position={[ox, oy, oz]}
      rotation={[rotX, rotY, rotZ]}
      scale={[
        artwork.scaleX ?? 1,
        artwork.scaleY ?? 1,
        artwork.scaleZ ?? 1
      ]}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={(e) => {
        e.stopPropagation()
        setHovered(false)
      }}
    >
      {/* Layer 1 — outer frame */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[fW + 0.12, fH + 0.12, 0.02]} />
        <meshStandardMaterial
          color={hovered || isSelected ? '#c4a840' : '#8b6c3a'}
          metalness={0.75}
          roughness={0.28}
        />
      </mesh>

      {/* Layer 2 — inner frame */}
      <mesh position={[0, 0, 0.015]} castShadow>
        <boxGeometry args={[fW + 0.08, fH + 0.08, 0.01]} />
        <meshStandardMaterial
          color={hovered || isSelected ? '#d4af37' : '#9a7840'}
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Layer 3 — mat */}
      <mesh position={[0, 0, 0.025]}>
        <boxGeometry args={[fW - 0.02, fH - 0.02, 0.008]} />
        <meshStandardMaterial color="#f2ede2" roughness={0.9} />
      </mesh>

      {/* Layer 4 — artwork */}
      <mesh ref={meshRef} position={[0, 0, 0.035]}>
        <planeGeometry args={[fW - 0.1, fH - 0.1]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.4}
          metalness={0.02}
        />
      </mesh>
    </group>
  )
}