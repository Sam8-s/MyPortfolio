import { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ErrorBoundary } from './ErrorBoundary';
import { OrbitControls } from '@react-three/drei';

function InteractiveMesh() {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    // Default rotational animation
    const speed = hovered ? 1.8 : 0.6;
    meshRef.current.rotation.x += delta * 0.4 * speed;
    meshRef.current.rotation.y += delta * 0.6 * speed;
    meshRef.current.rotation.z += delta * 0.2 * speed;
    
    // Pointer hover pulse/scale transition
    const targetScale = hovered ? 1.6 : 1.3;
    meshRef.current.scale.x += (targetScale - meshRef.current.scale.x) * 0.1;
    meshRef.current.scale.y += (targetScale - meshRef.current.scale.y) * 0.1;
    meshRef.current.scale.z += (targetScale - meshRef.current.scale.z) * 0.1;
  });

  return (
    <mesh
      ref={meshRef}
      scale={1.3}
      onClick={() => setClicked(!clicked)}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Torus Knot Geometry */}
      <torusKnotGeometry args={[1.5, 0.45, 120, 16]} />
      
      {/* Shiny, metallic glass-like material */}
      <meshPhysicalMaterial
        color={hovered ? "#06b6d4" : "#8b5cf6"}
        roughness={0.15}
        metalness={0.9}
        clearcoat={1.0}
        clearcoatRoughness={0.1}
        flatShading={true}
        wireframe={clicked}
      />
    </mesh>
  );
}

export const HeroShape = () => {
  const [isLowPower, setIsLowPower] = useState(false);

  useEffect(() => {
    const checkPerformance = () => {
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      const lowCores = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
      setIsLowPower(isMobile || lowCores);
    };
    checkPerformance();
  }, []);

  if (isLowPower) {
    // Beautiful pure CSS/SVG orbiting neon mesh fallback
    return (
      <div className="relative flex items-center justify-center w-full h-[320px] md:h-[450px]">
        {/* Orbiting ring */}
        <div className="absolute w-[240px] h-[240px] rounded-full border border-dashed border-cyan-500/40 animate-spin-slow pointer-events-none" style={{ animationDuration: '40s' }} />
        
        {/* Glowing center torus vector logo */}
        <div className="relative w-[180px] h-[180px] flex items-center justify-center animate-float-slow">
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_20px_rgba(139,92,246,0.6)]">
            <defs>
              <linearGradient id="neonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
            {/* Low-poly simulated shape */}
            <path
              d="M 50 15 L 80 35 L 80 65 L 50 85 L 20 65 L 20 35 Z"
              fill="none"
              stroke="url(#neonGrad)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M 50 15 L 50 85 M 20 35 L 80 65 M 20 65 L 80 35"
              fill="none"
              stroke="url(#neonGrad)"
              strokeWidth="0.75"
              strokeOpacity="0.4"
            />
            <circle cx="50" cy="50" r="12" fill="url(#neonGrad)" className="animate-pulse" style={{ animationDuration: '3s' }} />
          </svg>
        </div>
      </div>
    );
  }

  const fallbackUI = (
    <div className="relative flex items-center justify-center w-full h-[320px] md:h-[450px]">
      {/* Orbiting ring */}
      <div className="absolute w-[240px] h-[240px] rounded-full border border-dashed border-cyan-500/40 animate-spin-slow pointer-events-none" style={{ animationDuration: '40s' }} />
      
      {/* Glowing center torus vector logo */}
      <div className="relative w-[180px] h-[180px] flex items-center justify-center animate-float-slow">
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_20px_rgba(139,92,246,0.6)]">
          <defs>
            <linearGradient id="neonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="50%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          {/* Low-poly simulated shape */}
          <path
            d="M 50 15 L 80 35 L 80 65 L 50 85 L 20 65 L 20 35 Z"
            fill="none"
            stroke="url(#neonGrad)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M 50 15 L 50 85 M 20 35 L 80 65 M 20 65 L 80 35"
            fill="none"
            stroke="url(#neonGrad)"
            strokeWidth="0.75"
            strokeOpacity="0.4"
          />
          <circle cx="50" cy="50" r="12" fill="url(#neonGrad)" className="animate-pulse" style={{ animationDuration: '3s' }} />
        </svg>
      </div>
    </div>
  );

  return (
    <ErrorBoundary fallback={fallbackUI}>
      <div className="w-full h-[320px] md:h-[450px] cursor-grab active:cursor-grabbing relative">
        <Canvas camera={{ position: [0, 0, 6.5], fov: 45 }}>
          <ambientLight intensity={0.6} />
          
          {/* Colorful spotlights reacting to angles */}
          <pointLight position={[10, 10, 10]} intensity={1.5} color="#06b6d4" />
          <pointLight position={[-10, -10, -10]} intensity={1.0} color="#8b5cf6" />
          <directionalLight position={[0, 5, 0]} intensity={0.8} color="#ffffff" />
          
          <Suspense fallback={null}>
            <InteractiveMesh />
          </Suspense>
          
          <OrbitControls enableZoom={false} autoRotate={true} autoRotateSpeed={0.5} />
        </Canvas>
        
        {/* Visual tooltip indication */}
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-gray-500 font-display uppercase tracking-widest pointer-events-none opacity-40 hover:opacity-100 transition-opacity">
          Drag to Rotate • Click to Wireframe
        </span>
      </div>
    </ErrorBoundary>
  );
};

export default HeroShape;
