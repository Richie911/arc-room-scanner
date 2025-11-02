'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera } from '@react-three/drei';
import { RoomGeometry, Materials, ViewMode } from '@/types';
import { Wall } from './Wall';
import { Floor } from './Floor';
import { Ceiling } from './Ceiling';
import { Door } from './Door';
import { Window } from './Window';
import { Outlet } from './Outlet';
import { Switch } from './Switch';
import { Suspense } from 'react';

interface Scene3DProps {
  room: RoomGeometry;
  materials: Materials;
  viewMode?: ViewMode;
  showGrid?: boolean;
  showAxes?: boolean;
  className?: string;
}

function SceneContent({
  room,
  materials,
  viewMode = 'solid',
  showGrid = true,
}: Omit<Scene3DProps, 'className'>) {
  const wireframe = viewMode === 'wireframe';

  return (
    <>
      {/* Camera */}
      <PerspectiveCamera makeDefault position={[6, 4, 6]} fov={60} />

      {/* Lights */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <pointLight position={[0, room.dimensions.height - 0.5, 0]} intensity={0.3} />

      {/* Grid Helper */}
      {showGrid && (
        <Grid
          args={[20, 20]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#6b7280"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#374151"
          fadeDistance={25}
          fadeStrength={1}
          followCamera={false}
          infiniteGrid
        />
      )}

      {/* Floor */}
      <Floor geometry={room.floor} material={materials.floor} wireframe={wireframe} />

      {/* Ceiling */}
      <Ceiling
        geometry={room.ceiling}
        material={materials.ceiling}
        wireframe={wireframe}
      />

      {/* Walls */}
      {room.walls.map((wall) => (
        <Wall
          key={wall.id}
          geometry={wall}
          material={materials.wall}
          wireframe={wireframe}
        />
      ))}

      {/* Architectural Objects */}
      {room.objects.map((obj) => {
        switch (obj.type) {
          case 'door':
            return (
              <Door
                key={obj.id}
                object={obj}
                material={materials.door}
                wireframe={wireframe}
              />
            );
          case 'window':
            return (
              <Window
                key={obj.id}
                object={obj}
                material={materials.window}
                wireframe={wireframe}
              />
            );
          case 'outlet':
            return (
              <Outlet
                key={obj.id}
                object={obj}
                material={materials.outlet}
                wireframe={wireframe}
              />
            );
          case 'switch':
            return (
              <Switch
                key={obj.id}
                object={obj}
                material={materials.switch}
                wireframe={wireframe}
              />
            );
          default:
            return null;
        }
      })}

      {/* Controls */}
      <OrbitControls
        enableZoom
        enablePan
        enableRotate
        minDistance={2}
        maxDistance={20}
        maxPolarAngle={Math.PI / 2}
        target={[0, room.dimensions.height / 2, 0]}
      />
    </>
  );
}

export function Scene3D({
  room,
  materials,
  viewMode = 'solid',
  showGrid = true,
  showAxes = false,
  className = '',
}: Scene3DProps) {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas shadows dpr={[1, 2]}>
        <Suspense fallback={null}>
          <SceneContent
            room={room}
            materials={materials}
            viewMode={viewMode}
            showGrid={showGrid}
            showAxes={showAxes}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
