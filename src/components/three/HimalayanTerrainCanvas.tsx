import { Component, type ReactNode, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

class WebGLBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}

function HimalayanRidge({ intensity = 1 }: { intensity?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(26, 14, 72, 40);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const ridge1 = Math.sin(x * 0.45) * Math.cos(y * 0.55) * 1.45;
      const ridge2 = Math.sin(x * 1.15 + 1.4) * Math.sin(y * 0.9) * 0.55;
      const peak = Math.exp(-((x * x) / 36 + ((y - 1.5) * (y - 1.5)) / 12)) * 2.2;
      pos.setZ(i, (ridge1 + ridge2 + peak) * intensity);
    }
    geo.computeVertexNormals();
    return geo;
  }, [intensity]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    meshRef.current.rotation.z = Math.sin(t * 0.08) * 0.03;
    meshRef.current.position.x = state.pointer.x * 0.35;
    meshRef.current.position.y = -1.6 + state.pointer.y * 0.2;
  });

  return (
    <mesh ref={meshRef} geometry={geometry} rotation={[-Math.PI / 2.35, 0, 0]} position={[0, -1.6, -2]}>
      <meshStandardMaterial
        color="#C4A35A"
        wireframe
        transparent
        opacity={0.28}
        roughness={0.4}
        metalness={0.8}
      />
    </mesh>
  );
}

function GoldenDustParticles({ count = 140 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.025;
    pointsRef.current.position.y = Math.sin(t * 0.3) * 0.15;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#E8D5A3" transparent opacity={0.65} sizeAttenuation />
    </points>
  );
}

export function HimalayanTerrainCanvas({
  className = '',
  intensity = 1,
}: {
  className?: string;
  intensity?: number;
}) {
  return (
    <WebGLBoundary>
      <div className={className} aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 1.6, 8.5], fov: 46 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.7} />
          <directionalLight position={[4, 8, 5]} intensity={1.4} color="#E8D5A3" />
          <HimalayanRidge intensity={intensity} />
          <GoldenDustParticles count={130} />
        </Canvas>
      </div>
    </WebGLBoundary>
  );
}
