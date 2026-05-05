import { useState, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Html } from '@react-three/drei';
import { XMarkIcon, CameraIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import * as THREE from 'three';

interface ARViewProps {
  artwork: {
    id: string;
    title: string;
    imageUrl: string;
    description?: string;
  };
  onClose: () => void;
}

export default function ARView({ artwork, onClose }: ARViewProps) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [capturing, setCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  // Load texture
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(artwork.imageUrl, (tex) => {
      setTexture(tex);
    });
  }, [artwork.imageUrl]);

  // Start camera
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      } catch (err) {
        console.error('Error accessing camera:', err);
        alert('Unable to access camera. Please check permissions.');
      }
    };
    startCamera();

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, []);

  const handleScaleChange = (delta: number) => {
    setScale(prev => Math.max(0.5, Math.min(2, prev + delta)));
  };

  const handleRotate = () => {
    setRotation(prev => prev + 45);
  };

  const capturePhoto = () => {
    setCapturing(true);
    setTimeout(() => {
      if (videoRef.current && canvasRef.current && texture) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Draw artwork overlay
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = artwork.imageUrl;
        img.onload = () => {
          const size = Math.min(canvas.width, canvas.height) * 0.4 * scale;
          const x = canvas.width / 2 + position.x * canvas.width / 10;
          const y = canvas.height / 2 + position.y * canvas.height / 10;
          ctx?.save();
          ctx?.translate(x, y);
          ctx?.rotate(rotation * Math.PI / 180);
          ctx?.drawImage(img, -size / 2, -size / 2, size, size);
          ctx?.restore();
          
          // Download
          const link = document.createElement('a');
          link.download = `ar-${artwork.title}.png`;
          link.href = canvas.toDataURL();
          link.click();
          setCapturing(false);
        };
      }
    }, 100);
  };

  // Handle mouse/touch drag for moving artwork
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    const startX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const startY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const startPos = { ...position };
    
    const handleMove = (moveEvent: MouseEvent | TouchEvent) => {
      const currentX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : (moveEvent as MouseEvent).clientX;
      const currentY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : (moveEvent as MouseEvent).clientY;
      const dx = (currentX - startX) / 100;
      const dy = (currentY - startY) / 100;
      setPosition({ x: startPos.x + dx, y: startPos.y + dy });
    };
    
    const handleEnd = () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleMove);
      document.removeEventListener('touchend', handleEnd);
    };
    
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleMove);
    document.addEventListener('touchend', handleEnd);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Camera View */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      {/* 3D Overlay */}
      <div 
        className="absolute inset-0 pointer-events-auto cursor-grab active:cursor-grabbing"
        onMouseDown={handleDragStart}
        onTouchStart={handleDragStart}
      >
        <Canvas camera={{ position: [0, 0, 5] }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1} />
          <Environment preset="sunset" />
          
          <group
            position={[position.x, -position.y, 0]}
            rotation={[0, rotation * Math.PI / 180, 0]}
            scale={[scale, scale, scale]}
          >
            {texture && (
              <mesh>
                <planeGeometry args={[2, 2]} />
                <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
              </mesh>
            )}
            <Html position={[0, -1.2, 0]} center>
              <div className="bg-black/70 backdrop-blur-sm rounded-lg px-3 py-1 pointer-events-none">
                <p className="text-white text-xs">{artwork.title}</p>
              </div>
            </Html>
          </group>
        </Canvas>
      </div>
      
      {/* Controls */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
        <button
          onClick={() => handleScaleChange(-0.1)}
          className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-sm text-white text-xl flex items-center justify-center hover:bg-black/80 transition-all"
        >
          -
        </button>
        <button
          onClick={handleRotate}
          className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/80 transition-all"
        >
          <ArrowPathIcon className="w-5 h-5" />
        </button>
        <button
          onClick={() => handleScaleChange(0.1)}
          className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-sm text-white text-xl flex items-center justify-center hover:bg-black/80 transition-all"
        >
          +
        </button>
        <button
          onClick={capturePhoto}
          className="w-12 h-12 rounded-full bg-gallery-600 text-white flex items-center justify-center hover:bg-gallery-700 transition-all"
        >
          <CameraIcon className="w-5 h-5" />
        </button>
      </div>
      
      {/* Drag Instructions */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-sm rounded-full px-4 py-2">
        <p className="text-white text-xs">Drag to move artwork</p>
      </div>
      
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/80 transition-all"
      >
        <XMarkIcon className="w-5 h-5" />
      </button>
      
      {/* Capture Overlay */}
      {capturing && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-4 text-center">
            <div className="w-10 h-10 border-2 border-gallery-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-stone-700">Capturing...</p>
          </div>
        </div>
      )}
      
      {/* Hidden Canvas for Capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}