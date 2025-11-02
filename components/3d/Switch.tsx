'use client';

import { ArchitecturalObject, MaterialProperties } from '@/types';
import { useMemo } from 'react';

interface SwitchProps {
  object: ArchitecturalObject;
  material: MaterialProperties;
  wireframe?: boolean;
}

export function Switch({ object, material, wireframe = false }: SwitchProps) {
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
      {/* Switch plate */}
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

      {/* Switch toggle */}
      <mesh
        position={[0, 0, dimensions.depth]}
        rotation={[0.3, 0, 0]}
        castShadow
      >
        <boxGeometry args={[dimensions.width * 0.4, dimensions.height * 0.6, dimensions.depth * 0.5]} />
        <meshStandardMaterial
          color="#cccccc"
          metalness={0.5}
          roughness={0.3}
          wireframe={wireframe}
        />
      </mesh>

      {/* Screw holes */}
      <mesh
        position={[0, dimensions.height * 0.35, dimensions.depth * 0.9]}
        castShadow
      >
        <cylinderGeometry args={[0.008, 0.008, dimensions.depth * 0.5]} />
        <meshStandardMaterial color="#666666" wireframe={wireframe} />
      </mesh>

      <mesh
        position={[0, -dimensions.height * 0.35, dimensions.depth * 0.9]}
        castShadow
      >
        <cylinderGeometry args={[0.008, 0.008, dimensions.depth * 0.5]} />
        <meshStandardMaterial color="#666666" wireframe={wireframe} />
      </mesh>
    </group>
  );
}
