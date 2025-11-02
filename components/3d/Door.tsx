'use client';

import { ArchitecturalObject, MaterialProperties } from '@/types';
import { useMemo } from 'react';

interface DoorProps {
  object: ArchitecturalObject;
  material: MaterialProperties;
  wireframe?: boolean;
}

export function Door({ object, material, wireframe = false }: DoorProps) {
  const { position, rotation, dimensions } = object;

  const meshProps = useMemo(
    () => ({
      position: [position.x, position.y, position.z] as [number, number, number],
      rotation: [rotation.x, rotation.y, rotation.z] as [number, number, number],
    }),
    [position, rotation]
  );

  return (
    <group {...meshProps}>
      {/* Door frame */}
      <mesh castShadow>
        <boxGeometry args={[dimensions.width, dimensions.height, dimensions.depth]} />
        <meshStandardMaterial
          color={material.color}
          metalness={material.metalness}
          roughness={material.roughness}
          opacity={material.opacity}
          transparent={material.transparent}
          wireframe={wireframe}
        />
      </mesh>

      {/* Door handle */}
      <mesh position={[dimensions.width * 0.4, 0, dimensions.depth * 0.6]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.1]} />
        <meshStandardMaterial
          color="#888888"
          metalness={0.8}
          roughness={0.2}
          wireframe={wireframe}
        />
      </mesh>
    </group>
  );
}
