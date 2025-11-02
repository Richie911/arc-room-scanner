'use client';

import { ArchitecturalObject, MaterialProperties } from '@/types';
import { useMemo } from 'react';

interface OutletProps {
  object: ArchitecturalObject;
  material: MaterialProperties;
  wireframe?: boolean;
}

export function Outlet({ object, material, wireframe = false }: OutletProps) {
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
      {/* Outlet plate */}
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

      {/* Outlet holes (left) */}
      <mesh
        position={[-dimensions.width * 0.25, dimensions.height * 0.15, dimensions.depth]}
        castShadow
      >
        <cylinderGeometry args={[0.01, 0.01, dimensions.depth * 2]} />
        <meshStandardMaterial color="#333333" wireframe={wireframe} />
      </mesh>

      {/* Outlet holes (right) */}
      <mesh
        position={[dimensions.width * 0.25, dimensions.height * 0.15, dimensions.depth]}
        castShadow
      >
        <cylinderGeometry args={[0.01, 0.01, dimensions.depth * 2]} />
        <meshStandardMaterial color="#333333" wireframe={wireframe} />
      </mesh>

      {/* Ground hole */}
      <mesh
        position={[0, -dimensions.height * 0.25, dimensions.depth]}
        castShadow
      >
        <cylinderGeometry args={[0.012, 0.012, dimensions.depth * 2]} />
        <meshStandardMaterial color="#333333" wireframe={wireframe} />
      </mesh>
    </group>
  );
}
