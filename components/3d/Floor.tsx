'use client';

import { FloorGeometry, MaterialProperties } from '@/types';
import { useMemo } from 'react';

interface FloorProps {
  geometry: FloorGeometry;
  material: MaterialProperties;
  wireframe?: boolean;
}

export function Floor({ geometry, material, wireframe = false }: FloorProps) {
  const { position, width, depth } = geometry;

  const meshProps = useMemo(
    () => ({
      position: [position.x, position.y, position.z] as [number, number, number],
      rotation: [-Math.PI / 2, 0, 0] as [number, number, number],
    }),
    [position]
  );

  return (
    <mesh {...meshProps} receiveShadow>
      <planeGeometry args={[width, depth]} />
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
