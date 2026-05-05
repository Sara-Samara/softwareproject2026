import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Html } from '@react-three/drei';
import { XMarkIcon, ArrowsPointingOutIcon, ArrowsPointingInIcon } from '@heroicons/react/24/outline';
import * as THREE from 'three';

interface ModelViewer3DProps {
  artwork: {
    id: string;
    title: string;
    imageUrl: string;
    description?: string;
  };
  onClose: () => void;
}

export default function ModelViewer3D({ artwork, onClose }: ModelViewer3DProps) {
  const [fullscreen, setFullscreen] = useState(false);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  // Load texture
  useState(() => {
    const loader = new THREE.TextureLoader();
    loader.load(artwork.imageUrl, (tex) => {
      setTexture(tex);
    });
  });

  const toggleFullscreen = () => {
    if (!fullscreen) {
      document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-stone-900 to-stone-950">
      {/* 3D Canvas */}
      <Canvas camera={{ position: [0, 0, 3], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <directionalLight position={[-5, 5, 0]} intensity={0.5} />
        <pointLight position={[0, 2, 2]} intensity={0.3} />
        <Environment preset="studio" />
        
        {/* Rotating Artwork */}
        {texture && (
          <mesh rotation={[0, 0, 0]}>
            <planeGeometry args={[2.2, 2.2]} />
            <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
            <Html position={[0, -1.3, 0]} center>
              <div className="bg-black/70 backdrop-blur-sm rounded-lg px-4 py-2">
                <p className="text-white text-sm font-medium">{artwork.title}</p>
              </div>
            </Html>
          </mesh>
        )}
        
        {/* Ground Grid */}
        <gridHelper args={[5, 20, '#8b5cf6', '#3f3f46']} position={[0, -1.2, 0]} />
        
        {/* Controls */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          autoRotate={true}
          autoRotateSpeed={1.5}
          maxPolarAngle={Math.PI / 2}
          minDistance={1.5}
          maxDistance={5}
        />
      </Canvas>
      
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start">
        <div className="bg-black/60 backdrop-blur-sm rounded-lg px-4 py-2">
          <h3 className="text-white font-semibold">3D Preview</h3>
          <p className="text-white/60 text-xs">Drag to rotate • Scroll to zoom</p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={toggleFullscreen}
            className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/80 transition-all"
          >
            {fullscreen ? <ArrowsPointingInIcon className="w-5 h-5" /> : <ArrowsPointingOutIcon className="w-5 h-5" />}
          </button>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/80 transition-all"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* Instructions */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-sm rounded-full px-4 py-2">
        <p className="text-white text-xs">🖱️ Mouse: Drag to rotate • Scroll to zoom</p>
      </div>
    </div>
  );
}