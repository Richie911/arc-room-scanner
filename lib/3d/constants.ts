import { SceneConfig } from '@/types';

export const DEFAULT_SCENE_CONFIG: SceneConfig = {
  camera: {
    position: { x: 6, y: 4, z: 6 },
    fov: 60,
    near: 0.1,
    far: 1000,
  },
  lighting: {
    ambient: {
      color: '#ffffff',
      intensity: 0.5,
    },
    directional: {
      color: '#ffffff',
      intensity: 1,
      position: { x: 5, y: 10, z: 5 },
    },
  },
  controls: {
    enableZoom: true,
    enablePan: true,
    enableRotate: true,
    minDistance: 2,
    maxDistance: 20,
  },
  helpers: {
    grid: true,
    axes: false,
  },
};

export const DEFAULT_ROOM_DIMENSIONS = {
  width: 4,
  height: 2.5,
  depth: 4,
};

export const WALL_THICKNESS = 0.1;

export const OBJECT_DIMENSIONS = {
  door: { width: 0.9, height: 2.0, depth: 0.05 },
  window: { width: 1.2, height: 1.0, depth: 0.05 },
  outlet: { width: 0.15, height: 0.1, depth: 0.05 },
  switch: { width: 0.1, height: 0.15, depth: 0.05 },
};
