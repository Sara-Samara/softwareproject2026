import { useState, useEffect, Suspense, useCallback, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useNavigate } from 'react-router-dom'
import { useMyArtworks, useBulkUpdatePositions } from '@/hooks/useArtworks'
import { Spinner } from '@/components/common/Spinner'
import Button from '@/components/common/Button'
import type { Artwork, UpdateArtworkPositionRequest } from '@/types'
import { ViewColumnsIcon, CubeIcon, ArrowPathIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useAuthStore } from '@/store/authStore'
import { ROUTES } from '@/utils/constants'
import { getImageUrl } from '@/utils/helpers'
import toast from 'react-hot-toast'
import ArtworkFrame from '@/components/gallery/ArtworkFrame'

interface WallPosition {
  id: string
  label: string
  positionX: number
  positionY: number
  positionZ: number
  gridX: number
  gridY: number
}

const WALL_POSITIONS: WallPosition[] = [
  // Front Wall (Z is positive)
  { id: 'front-1', label: 'Front Wall Left',   positionX: -3, positionY: 1.6, positionZ:  9.8, gridX: 30, gridY: 20 },
  { id: 'front-2', label: 'Front Wall Center',  positionX:  0, positionY: 1.6, positionZ:  9.8, gridX: 50, gridY: 20 },
  { id: 'front-3', label: 'Front Wall Right',  positionX:  3, positionY: 1.6, positionZ:  9.8, gridX: 70, gridY: 20 },
  // Back Wall (Z is negative)
  { id: 'back-1',  label: 'Back Wall Left',     positionX: -3, positionY: 1.6, positionZ: -9.8, gridX: 30, gridY: 80 },
  { id: 'back-2',  label: 'Back Wall Center',   positionX:  0, positionY: 1.6, positionZ: -9.8, gridX: 50, gridY: 80 },
  { id: 'back-3',  label: 'Back Wall Right',    positionX:  3, positionY: 1.6, positionZ: -9.8, gridX: 70, gridY: 80 },
  // Left Wall (X is negative)
  { id: 'left-1',  label: 'Left Wall Front',    positionX: -9.8, positionY: 1.6, positionZ:  3, gridX: 15, gridY: 35 },
  { id: 'left-2',  label: 'Left Wall Center',   positionX: -9.8, positionY: 1.6, positionZ:  0, gridX: 15, gridY: 50 },
  { id: 'left-3',  label: 'Left Wall Back',     positionX: -9.8, positionY: 1.6, positionZ: -3, gridX: 15, gridY: 65 },
  // Right Wall (X is positive)
  { id: 'right-1', label: 'Right Wall Front',   positionX:  9.8, positionY: 1.6, positionZ:  3, gridX: 85, gridY: 35 },
  { id: 'right-2', label: 'Right Wall Center',  positionX:  9.8, positionY: 1.6, positionZ:  0, gridX: 85, gridY: 50 },
  { id: 'right-3', label: 'Right Wall Back',    positionX:  9.8, positionY: 1.6, positionZ: -3, gridX: 85, gridY: 65 },
]

function PreviewLighting() {
  return (
    <>
      <ambientLight intensity={0.65} color="#fff4e6" />
      <directionalLight position={[5, 7, 5]} intensity={0.9} castShadow shadow-mapSize={[512, 512]} color="#fff8f0" />
      <pointLight position={[0, 3, 0]}   intensity={0.4} color="#ffd4a0" />
      <pointLight position={[0, 2.5, -7]} intensity={0.5} color="#fff0e0" />
      <pointLight position={[0, 2.5,  7]} intensity={0.5} color="#fff0e0" />
      <pointLight position={[-7, 2.5, 0]} intensity={0.5} color="#fff0e0" />
      <pointLight position={[ 7, 2.5, 0]} intensity={0.5} color="#fff0e0" />
    </>
  )
}

function PreviewRoom() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial color="#1e1811" roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.4, -10.1]}><boxGeometry args={[22, 4.8, 0.2]} /><meshStandardMaterial color="#ece6dc" /></mesh>
      <mesh position={[0, 2.4, 10.1]}><boxGeometry args={[22, 4.8, 0.2]} /><meshStandardMaterial color="#ece6dc" /></mesh>
      <mesh position={[-10.1, 2.4, 0]}><boxGeometry args={[0.2, 4.8, 22]} /><meshStandardMaterial color="#ece6dc" /></mesh>
      <mesh position={[10.1, 2.4, 0]}><boxGeometry args={[0.2, 4.8, 22]} /><meshStandardMaterial color="#ece6dc" /></mesh>
      <gridHelper args={[20, 20, '#c8aa6a', '#c8aa6a']} position={[0, 0.02, 0]} />
    </group>
  )
}

export default function GalleryLayoutEditorPage() {
  const { isAuthenticated, accessToken } = useAuthStore()
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d')
  const [positions, setPositions] = useState<Map<string, UpdateArtworkPositionRequest>>(new Map())
  const [draggedArtworkId, setDraggedArtworkId] = useState<string | null>(null)
  const pendingToastRef = useRef<string | null>(null)

  const { data: artworks, isLoading } = useMyArtworks()
  const { mutate: savePositions, isPending: isSaving } = useBulkUpdatePositions()

  useEffect(() => {
    if (pendingToastRef.current) {
      toast.success(pendingToastRef.current, { duration: 1500 })
      pendingToastRef.current = null
    }
  })

  useEffect(() => {
    if (!isAuthenticated || !accessToken) navigate(ROUTES.LOGIN)
  }, [isAuthenticated, accessToken, navigate])

  const resolvedArtworks: Artwork[] = (artworks ?? []).map((aw: Artwork) => {
    const local = positions.get(aw.id)
    return local ? { ...aw, ...local } : aw
  })

  const handleSave = () => {
    const updatedPositions = Array.from(positions.values())
    if (updatedPositions.length === 0) {
      toast.error('No changes to save')
      return
    }
    savePositions(updatedPositions, {
      onSuccess: () => {
        toast.success('Layout saved successfully!')
        setPositions(new Map())
      },
    })
  }

  const handleDragStart = useCallback((artworkId: string) => {
    setDraggedArtworkId(artworkId)
  }, [])

  const handleDrop = useCallback((wallPosition: WallPosition) => {
    if (!draggedArtworkId) return

    const artworkId = draggedArtworkId
    let rotationY = 0

    // منطق الدوران المصحح لضمان مواجهة مركز الغرفة
    if (wallPosition.id.startsWith('front')) {
      rotationY = Math.PI      // Z+ : يلف 180 درجة لينظر للداخل
    } else if (wallPosition.id.startsWith('back')) {
      rotationY = 0            // Z- : يبقى 0 لينظر للداخل (تلقائياً)
    } else if (wallPosition.id.startsWith('left')) {
      rotationY = Math.PI / 2  // X- : يلف 90 درجة لينظر لليمين
    } else if (wallPosition.id.startsWith('right')) {
      rotationY = -Math.PI / 2 // X+ : يلف -90 درجة لينظر لليسار
    }

    setPositions((prev) => {
      const base = artworks?.find((a: Artwork) => a.id === artworkId)
      const merged: UpdateArtworkPositionRequest = {
        artworkId,
        positionX: wallPosition.positionX,
        positionY: wallPosition.positionY,
        positionZ: wallPosition.positionZ,
        rotationX: 0, // الإطار عمودي افتراضياً في مكون ArtworkFrame
        rotationY,
        rotationZ: 0,
        scaleX: base?.scaleX ?? 1,
        scaleY: base?.scaleY ?? 1,
        scaleZ: base?.scaleZ ?? 1,
      }
      pendingToastRef.current = `Placed on ${wallPosition.label}`
      return new Map(prev).set(artworkId, merged)
    })
    setDraggedArtworkId(null)
  }, [draggedArtworkId, artworks])

  const removeArtworkFromPosition = useCallback((artworkId: string) => {
    setPositions((prev) => {
      const newMap = new Map(prev)
      newMap.delete(artworkId)
      pendingToastRef.current = 'Artwork removed'
      return newMap
    })
  }, [])

  if (isLoading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  const publishedArtworks = resolvedArtworks.filter((a: Artwork) => a.isPublished)

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-stone-800 flex items-center gap-2">
            <ViewColumnsIcon className="h-6 w-6 text-gallery-600" />
            Gallery Layout Editor
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setViewMode(v => v === '2d' ? '3d' : '2d')} leftIcon={<ArrowPathIcon className="h-4 w-4" />}>
            {viewMode === '2d' ? 'Preview 3D' : 'Back to 2D'}
          </Button>
          <Button onClick={handleSave} isLoading={isSaving} disabled={positions.size === 0} leftIcon={<CubeIcon className="h-4 w-4" />}>
            Save layout
          </Button>
        </div>
      </div>

      {viewMode === '2d' ? (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-4 min-h-0">
          {/* Sidebar */}
          <div className="lg:col-span-2 bg-white border border-stone-100 rounded-2xl shadow-sm flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-stone-100 text-sm font-medium bg-stone-50">Artworks</div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-2 gap-3">
                {publishedArtworks.map((aw) => (
                  <div
                    key={aw.id}
                    draggable
                    onDragStart={() => handleDragStart(aw.id)}
                    className={`p-2 rounded-xl border-2 cursor-move transition-all ${positions.has(aw.id) ? 'border-gallery-500 bg-gallery-50' : 'border-stone-200'}`}
                  >
                    <img src={getImageUrl(aw.imageUrl)} alt={aw.title} className="w-full h-24 object-cover rounded-lg mb-2" />
                    <p className="text-xs font-medium truncate">{aw.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="lg:col-span-3 bg-white border border-stone-100 rounded-2xl shadow-sm overflow-hidden relative p-6">
            <div className="relative w-full h-full bg-stone-100 rounded-xl border-2 border-stone-200">
              <div className="absolute inset-[15%] border-2 border-stone-300 rounded-lg" />
              {WALL_POSITIONS.map((pos) => {
                const artworkAtPosition = publishedArtworks.find(aw => aw.positionX === pos.positionX && aw.positionZ === pos.positionZ)
                return (
                  <div
                    key={pos.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${pos.gridX}%`, top: `${pos.gridY}%` }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(pos)}
                  >
                    {artworkAtPosition ? (
                      <div className="relative group">
                        <img src={getImageUrl(artworkAtPosition.imageUrl)} className="w-16 h-16 rounded-xl border-2 border-gallery-500 shadow-lg object-cover bg-white" />
                        <button onClick={() => removeArtworkFromPosition(artworkAtPosition.id)} className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"><XMarkIcon className="w-3 h-3" /></button>
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-xl border-2 border-dashed border-stone-400 flex items-center justify-center text-stone-400 hover:border-gallery-400 transition-colors cursor-pointer">+</div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      ) : (
        /* 3D Preview */
        <div className="flex-1 bg-white border border-stone-100 rounded-2xl shadow-sm overflow-hidden">
          <Canvas shadows camera={{ position: [0, 5, 12], fov: 60 }}>
            <Suspense fallback={null}>
              <PreviewLighting />
              <PreviewRoom />
              {publishedArtworks
                .filter(aw => aw.positionX !== 0 || aw.positionZ !== 0)
                .map((aw) => (
                  <ArtworkFrame key={aw.id} artwork={aw} onClick={() => {}} />
                ))}
            </Suspense>
            <OrbitControls target={[0, 1.5, 0]} maxPolarAngle={Math.PI / 1.8} />
          </Canvas>
        </div>
      )}
    </div>
  )
}