import { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ErrorBoundary } from './ErrorBoundary';

// Three.js Point Cloud logic
function StarsGroup({ mouse }) {
  const pointsRef = useRef();
  
  const [positions] = useState(() => {
    const count = 1000;
    const coords = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      coords[i * 3] = (Math.random() - 0.5) * 80;     // X
      coords[i * 3 + 1] = (Math.random() - 0.5) * 80; // Y
      coords[i * 3 + 2] = (Math.random() - 0.5) * 80; // Z
    }
    return coords;
  });

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    
    // Slow rotational drift
    pointsRef.current.rotation.y += delta * 0.02;
    pointsRef.current.rotation.x += delta * 0.01;
    
    // Interactive mouse drag drift
    const targetX = mouse.current.x * 0.15;
    const targetY = mouse.current.y * 0.15;
    pointsRef.current.rotation.x += (targetY - pointsRef.current.rotation.x) * 0.05;
    pointsRef.current.rotation.y += (targetX - pointsRef.current.rotation.y) * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.15}
        sizeAttenuation={true}
        transparent={true}
        opacity={0.5}
        depthWrite={false}
      />
    </points>
  );
}

export const StarField = () => {
  const mouse = useRef({ x: 0, y: 0 });
  const [isLowPower, setIsLowPower] = useState(false);

  useEffect(() => {
    // Check performance budget
    const checkPerformance = () => {
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      const lowCores = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
      const lowRam = navigator.deviceMemory && navigator.deviceMemory < 4;
      setIsLowPower(isMobile || lowCores || lowRam);
    };
    checkPerformance();

    const handleMouseMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (isLowPower) {
    // Gracefully degrade to lightweight CSS animated background
    return (
      <div className="absolute inset-0 z-[-10] overflow-hidden bg-space-black pointer-events-none">
        {/* CSS simulated particles */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.15)_0%,rgba(3,7,18,0.9)_80%)]" />
        <div className="absolute w-[2px] h-[2px] bg-white rounded-full top-[10%] left-[20%] opacity-40 shadow-[0_0_8px_#fff] animate-pulse-glow" style={{ animationDuration: '4s' }} />
        <div className="absolute w-[3px] h-[3px] bg-white rounded-full top-[35%] left-[80%] opacity-30 shadow-[0_0_6px_#fff] animate-pulse-glow" style={{ animationDuration: '6s' }} />
        <div className="absolute w-[2px] h-[2px] bg-white rounded-full top-[70%] left-[15%] opacity-50 shadow-[0_0_8px_#fff] animate-pulse-glow" style={{ animationDuration: '5s' }} />
        <div className="absolute w-[4px] h-[4px] bg-white rounded-full top-[60%] left-[70%] opacity-20 shadow-[0_0_10px_#fff] animate-pulse-glow" style={{ animationDuration: '8s' }} />
        <div className="absolute w-[2px] h-[2px] bg-white rounded-full top-[85%] left-[45%] opacity-65 shadow-[0_0_8px_#fff] animate-pulse-glow" style={{ animationDuration: '3s' }} />
        
        {/* Space neon glow details */}
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none animate-float-slow" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-violet-500/10 blur-[120px] pointer-events-none animate-float-medium" />
      </div>
    );
  }

  const fallbackUI = (
    <div className="absolute inset-0 z-[-10] overflow-hidden bg-space-black pointer-events-none">
      {/* CSS simulated particles */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.15)_0%,rgba(3,7,18,0.9)_80%)]" />
      <div className="absolute w-[2px] h-[2px] bg-white rounded-full top-[10%] left-[20%] opacity-40 shadow-[0_0_8px_#fff] animate-pulse-glow" style={{ animationDuration: '4s' }} />
      <div className="absolute w-[3px] h-[3px] bg-white rounded-full top-[35%] left-[80%] opacity-30 shadow-[0_0_6px_#fff] animate-pulse-glow" style={{ animationDuration: '6s' }} />
      <div className="absolute w-[2px] h-[2px] bg-white rounded-full top-[70%] left-[15%] opacity-50 shadow-[0_0_8px_#fff] animate-pulse-glow" style={{ animationDuration: '5s' }} />
      <div className="absolute w-[4px] h-[4px] bg-white rounded-full top-[60%] left-[70%] opacity-20 shadow-[0_0_10px_#fff] animate-pulse-glow" style={{ animationDuration: '8s' }} />
      <div className="absolute w-[2px] h-[2px] bg-white rounded-full top-[85%] left-[45%] opacity-65 shadow-[0_0_8px_#fff] animate-pulse-glow" style={{ animationDuration: '3s' }} />
      
      {/* Space neon glow details */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none animate-float-slow" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-violet-500/10 blur-[120px] pointer-events-none animate-float-medium" />
    </div>
  );

  return (
    <ErrorBoundary fallback={fallbackUI}>
      <div className="absolute inset-0 z-[-10] overflow-hidden bg-space-black pointer-events-none">
        {/* Dynamic linear backgrounds */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.06)_0%,rgba(3,7,18,0.9)_90%)]" />
        
        {/* Decorative large visual blurred nebulas */}
        <div className="absolute top-[-30%] left-[-20%] w-[70%] h-[70%] rounded-full bg-cyan-600/5 blur-[160px] pointer-events-none" />
        <div className="absolute bottom-[-30%] right-[-20%] w-[70%] h-[70%] rounded-full bg-violet-600/5 blur-[160px] pointer-events-none" />
        
        <Canvas camera={{ position: [0, 0, 30], fov: 60 }} gl={{ antialias: false }}>
          <Suspense fallback={null}>
            <StarsGroup mouse={mouse} />
          </Suspense>
        </Canvas>
      </div>
    </ErrorBoundary>
  );
};

export default StarField;
