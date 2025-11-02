'use client';

import { ArchitecturalObject, MaterialProperties } from '@/types';
import { useMemo } from 'react';

interface WindowProps {
  object: ArchitecturalObject;
  material: MaterialProperties;
  wireframe?: boolean;
}

export function Window({ object, material, wireframe = false }: WindowProps) {
  const { position, rotation, dimensions } = object;

  const meshProps = useMemo(
    () => ({
      position: [position.x, position.y, position.z] as [number, number, number],
      rotation: [rotation.x, rotation.y, rotation.z] as [number, number, number],
    }),
    [position, rotation]
  );

  const frameThickness = 0.05;

  return (
    <group {...meshProps}>
      {/* Window glass */}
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

      {/* Window frame - top */}
      <mesh
        position={[0, dimensions.height / 2 + frameThickness / 2, 0]}
        castShadow
      >
        <boxGeometry args={[dimensions.width, frameThickness, dimensions.depth]} />
        <meshStandardMaterial
          color="#ffffff"
          metalness={0.2}
          roughness={0.5}
          wireframe={wireframe}
        />
      </mesh>

      {/* Window frame - bottom */}
      <mesh
        position={[0, -dimensions.height / 2 - frameThickness / 2, 0]}
        castShadow
      >
        <boxGeometry args={[dimensions.width, frameThickness, dimensions.depth]} />
        <meshStandardMaterial
          color="#ffffff"
          metalness={0.2}
          roughness={0.5}
          wireframe={wireframe}
        />
      </mesh>

      {/* Window frame - left */}
      <mesh
        position={[-dimensions.width / 2 - frameThickness / 2, 0, 0]}
        castShadow
      >
        <boxGeometry args={[frameThickness, dimensions.height, dimensions.depth]} />
        <meshStandardMaterial
          color="#ffffff"
          metalness={0.2}
          roughness={0.5}
          wireframe={wireframe}
        />
      </mesh>

      {/* Window frame - right */}
      <mesh
        position={[dimensions.width / 2 + frameThickness / 2, 0, 0]}
        castShadow
      >
        <boxGeometry args={[frameThickness, dimensions.height, dimensions.depth]} />
        <meshStandardMaterial
          color="#ffffff"
          metalness={0.2}
          roughness={0.5}
          wireframe={wireframe}
        />
      </mesh>
    </group>
  );
}
