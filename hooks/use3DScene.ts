import { useState, useCallback, useMemo } from 'react';
import {
  RoomGeometry,
  RoomDimensions,
  Materials,
  ViewMode,
  Detection,
  Point3D,
  SceneConfig,
} from '@/types';
import { RoomBuilder, ObjectPlacer, TextureManager } from '@/lib/3d';

export function use3DScene() {
  const [room, setRoom] = useState<RoomGeometry>(() =>
    RoomBuilder.createDefaultRoom()
  );
  const [materials, setMaterials] = useState<Materials>(() =>
    TextureManager.getDefaultMaterials()
  );
  const [viewMode, setViewMode] = useState<ViewMode>('solid');
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(false);

  const sceneConfig: SceneConfig = useMemo(
    () => ({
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
        grid: showGrid,
        axes: showAxes,
      },
    }),
    [showGrid, showAxes]
  );

  const updateRoomDimensions = useCallback((dimensions: RoomDimensions) => {
    setRoom((current) => RoomBuilder.updateRoomDimensions(current, dimensions));
  }, []);

  const convertDetectionsTo3D = useCallback(
    (detections: Detection[], imageWidth: number, imageHeight: number) => {
      setRoom((current) => {
        const objects = ObjectPlacer.placeMultipleObjects(
          detections,
          current.walls,
          imageWidth,
          imageHeight
        );

        return {
          ...current,
          objects,
        };
      });
    },
    []
  );

  const addObjectToRoom = useCallback(
    (
      type: 'door' | 'window' | 'outlet' | 'switch',
      wallDirection: 'north' | 'south' | 'east' | 'west',
      position: { x: number; y: number }
    ) => {
      setRoom((current) => {
        const wall = current.walls.find((w) => w.direction === wallDirection);
        if (!wall) return current;

        const newObject = ObjectPlacer.placeObjectOnWall(type, wall, position);

        return {
          ...current,
          objects: [...current.objects, newObject],
        };
      });
    },
    []
  );

  const removeObject = useCallback((objectId: string) => {
    setRoom((current) => ({
      ...current,
      objects: current.objects.filter((obj) => obj.id !== objectId),
    }));
  }, []);

  const clearObjects = useCallback(() => {
    setRoom((current) => ({
      ...current,
      objects: [],
    }));
  }, []);

  const resetRoom = useCallback(() => {
    setRoom(RoomBuilder.createDefaultRoom());
    setMaterials(TextureManager.getDefaultMaterials());
    setViewMode('solid');
  }, []);

  const updateMaterials = useCallback((newMaterials: Partial<Materials>) => {
    setMaterials((current) => ({ ...current, ...newMaterials }));
  }, []);

  const toggleViewMode = useCallback(() => {
    setViewMode((current) => {
      switch (current) {
        case 'solid':
          return 'wireframe';
        case 'wireframe':
          return 'textured';
        case 'textured':
          return 'solid';
      }
    });
  }, []);

  const appliedMaterials = useMemo(
    () => TextureManager.applyViewMode(materials, viewMode),
    [materials, viewMode]
  );

  const roomBounds = useMemo(() => RoomBuilder.getRoomBounds(room), [room]);

  const objectCount = useMemo(
    () => ({
      total: room.objects.length,
      doors: room.objects.filter((obj) => obj.type === 'door').length,
      windows: room.objects.filter((obj) => obj.type === 'window').length,
      outlets: room.objects.filter((obj) => obj.type === 'outlet').length,
      switches: room.objects.filter((obj) => obj.type === 'switch').length,
    }),
    [room.objects]
  );

  return {
    // State
    room,
    materials: appliedMaterials,
    viewMode,
    showGrid,
    showAxes,
    sceneConfig,
    roomBounds,
    objectCount,

    // Actions
    setRoom,
    updateRoomDimensions,
    convertDetectionsTo3D,
    addObjectToRoom,
    removeObject,
    clearObjects,
    resetRoom,
    updateMaterials,
    setViewMode,
    toggleViewMode,
    setShowGrid,
    setShowAxes,
  };
}
