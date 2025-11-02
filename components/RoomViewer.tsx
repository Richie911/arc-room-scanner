'use client';

import { RoomGeometry } from '@/types';
import { use3DScene } from '@/hooks/use3DScene';
import { Scene3D } from './3d';
import { Button } from './ui/button';
import { ModelExporter } from '@/lib/3d';
import {
  Box,
  Grid3x3,
  Download,
  Eye,
  Maximize2,
  RotateCcw,
  Info,
} from 'lucide-react';
import { useState, useEffect } from 'react';

interface RoomViewerProps {
  initialRoom?: RoomGeometry;
  scanId?: string;
  showControls?: boolean;
  className?: string;
}

export function RoomViewer({
  initialRoom,
  scanId,
  showControls = true,
  className = '',
}: RoomViewerProps) {
  const {
    room,
    materials,
    viewMode,
    showGrid,
    objectCount,
    setRoom,
    toggleViewMode,
    setShowGrid,
    resetRoom,
  } = use3DScene();

  const [showStats, setShowStats] = useState(true);

  useEffect(() => {
    if (initialRoom) {
      setRoom(initialRoom);
    }
  }, [initialRoom, setRoom]);

  const handleExport = async () => {
    const filename = scanId
      ? ModelExporter.generateFilename(scanId)
      : 'room-model';

    await ModelExporter.downloadModel(room, filename, {
      format: 'glb',
      includeTextures: true,
      binary: true,
    });
  };

  const handleExportJSON = async () => {
    const filename = scanId
      ? ModelExporter.generateFilename(scanId)
      : 'room-model';

    await ModelExporter.downloadModel(room, filename, {
      format: 'gltf',
      includeTextures: false,
      binary: false,
    });
  };

  return (
    <div className={`relative w-full h-full ${className}`}>
      {/* 3D Scene */}
      <Scene3D
        room={room}
        materials={materials}
        viewMode={viewMode}
        showGrid={showGrid}
        className="w-full h-full"
      />

      {/* Stats Overlay */}
      {showStats && (
        <div className="absolute top-4 left-4 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
          <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
            <Info className="w-4 h-4" />
            Room Info
          </h3>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between gap-4">
              <span className="text-slate-600 dark:text-slate-400">
                Dimensions:
              </span>
              <span className="font-mono">
                {room.dimensions.width.toFixed(1)}m x{' '}
                {room.dimensions.depth.toFixed(1)}m x{' '}
                {room.dimensions.height.toFixed(1)}m
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-600 dark:text-slate-400">Objects:</span>
              <span className="font-mono">{objectCount.total}</span>
            </div>
            {objectCount.doors > 0 && (
              <div className="flex justify-between gap-4 pl-4">
                <span className="text-slate-600 dark:text-slate-400">Doors:</span>
                <span className="font-mono">{objectCount.doors}</span>
              </div>
            )}
            {objectCount.windows > 0 && (
              <div className="flex justify-between gap-4 pl-4">
                <span className="text-slate-600 dark:text-slate-400">
                  Windows:
                </span>
                <span className="font-mono">{objectCount.windows}</span>
              </div>
            )}
            {objectCount.outlets > 0 && (
              <div className="flex justify-between gap-4 pl-4">
                <span className="text-slate-600 dark:text-slate-400">
                  Outlets:
                </span>
                <span className="font-mono">{objectCount.outlets}</span>
              </div>
            )}
            {objectCount.switches > 0 && (
              <div className="flex justify-between gap-4 pl-4">
                <span className="text-slate-600 dark:text-slate-400">
                  Switches:
                </span>
                <span className="font-mono">{objectCount.switches}</span>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <span className="text-slate-600 dark:text-slate-400">View:</span>
              <span className="font-mono capitalize">{viewMode}</span>
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      {showControls && (
        <div className="absolute bottom-4 right-4 flex flex-col gap-2">
          <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-lg p-2 shadow-lg flex flex-col gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowStats(!showStats)}
              title="Toggle Stats"
            >
              <Info className="w-4 h-4" />
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={toggleViewMode}
              title="Toggle View Mode"
            >
              <Eye className="w-4 h-4" />
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowGrid(!showGrid)}
              title="Toggle Grid"
            >
              <Grid3x3 className="w-4 h-4" />
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={resetRoom}
              title="Reset Room"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>

            <div className="h-px bg-slate-200 dark:bg-slate-700 my-1" />

            <Button
              size="sm"
              variant="ghost"
              onClick={handleExport}
              title="Export GLB"
            >
              <Download className="w-4 h-4" />
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={handleExportJSON}
              title="Export GLTF"
            >
              <Box className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* View Mode Indicator */}
      <div className="absolute bottom-4 left-4">
        <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-lg">
          <span className="text-xs font-medium capitalize flex items-center gap-2">
            <Maximize2 className="w-3 h-3" />
            {viewMode} Mode
          </span>
        </div>
      </div>
    </div>
  );
}
