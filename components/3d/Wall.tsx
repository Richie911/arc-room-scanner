'use client';

import { WallGeometry, MaterialProperties } from '@/types';
import { useMemo } from 'react';

interface WallProps {
  geometry: WallGeometry;
  material: MaterialProperties;
  wireframe?: boolean;
}

export function Wall({ geometry, material, wireframe = false }: WallProps) {
  const { position, rotation, width, height, thickness } = geometry;

  const meshProps = useMemo(
    () => ({
      position: [position.x, position.y, position.z] as [number, number, number],
      rotation: [rotation.x, rotation.y, rotation.z] as [number, number, number],
    }),
    [position, rotation]
  );

  return (
    <mesh {...meshProps} castShadow receiveShadow>
      <boxGeometry args={[width, height, thickness]} />
      <meshStandardMaterial
        color={material.color}
        metalness={material.metalness}
        roughness={material.roughness}
        opacity={material.opacity}
        transparent={material.transparent}
        wireframe={wireframe}
      />
    </mesh>
  );
}
