// Core types for Arc Room Scanner

export interface ScanData {
  id: string;
  timestamp: Date;
  imageUrl: string;
  detections?: Detection[];
  model3DUrl?: string;
  roomGeometry?: RoomGeometry;
}

export interface Detection {
  class: string;
  score: number;
  bbox: [number, number, number, number]; // [x, y, width, height]
}

export interface RoomDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface ScannerState {
  isScanning: boolean;
  currentScan: ScanData | null;
  scans: ScanData[];
  error: string | null;
}

// Camera and Video Stream Types
export type CameraFacingMode = 'user' | 'environment';

export interface CameraConfig {
  facingMode: CameraFacingMode;
  width?: number;
  height?: number;
  frameRate?: number;
}

export interface VideoStreamState {
  stream: MediaStream | null;
  isLoading: boolean;
  isActive: boolean;
  error: string | null;
  facingMode: CameraFacingMode;
  hasMultipleCameras: boolean;
}

export interface FrameData {
  imageData: ImageData;
  timestamp: number;
  width: number;
  height: number;
}

export interface CapturedFrame {
  dataUrl: string;
  timestamp: number;
  blob: Blob;
}

// AI Detection Types

export type ArchitecturalElement =
  | 'door'
  | 'window'
  | 'outlet'
  | 'switch'
  | 'person'
  | 'furniture'
  | 'other';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectionResult {
  id: string;
  class: ArchitecturalElement;
  confidence: number;
  boundingBox: BoundingBox;
  timestamp: number;
  trackingId?: string;
  position3D?: Point3D;
}

export interface DetectionStats {
  totalDetections: number;
  detectionsByClass: Record<string, number>;
  averageConfidence: number;
  fps: number;
}

export type AIModelState =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'detecting'
  | 'error';

export interface AIModelStatus {
  state: AIModelState;
  error?: string;
  loadProgress?: number;
}

export interface DetectionConfig {
  confidenceThreshold: number;
  maxDetections: number;
  detectionInterval: number; // ms between detections
  enableTracking: boolean;
  enable3DEstimation: boolean;
}

// 3D Scene Types

export interface RoomGeometry {
  dimensions: RoomDimensions;
  walls: WallGeometry[];
  floor: FloorGeometry;
  ceiling: CeilingGeometry;
  objects: ArchitecturalObject[];
}

export interface WallGeometry {
  id: string;
  position: Point3D;
  rotation: Point3D;
  width: number;
  height: number;
  thickness: number;
  direction: 'north' | 'south' | 'east' | 'west';
}

export interface FloorGeometry {
  position: Point3D;
  width: number;
  depth: number;
}

export interface CeilingGeometry {
  position: Point3D;
  width: number;
  depth: number;
}

export interface ArchitecturalObject {
  id: string;
  type: 'door' | 'window' | 'outlet' | 'switch';
  position: Point3D;
  rotation: Point3D;
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  wallId?: string;
}

export interface SceneConfig {
  camera: {
    position: Point3D;
    fov: number;
    near: number;
    far: number;
  };
  lighting: {
    ambient: {
      color: string;
      intensity: number;
    };
    directional: {
      color: string;
      intensity: number;
      position: Point3D;
    };
  };
  controls: {
    enableZoom: boolean;
    enablePan: boolean;
    enableRotate: boolean;
    minDistance: number;
    maxDistance: number;
  };
  helpers: {
    grid: boolean;
    axes: boolean;
  };
}

export interface MaterialProperties {
  color: string;
  metalness: number;
  roughness: number;
  opacity: number;
  transparent: boolean;
}

export interface Materials {
  wall: MaterialProperties;
  floor: MaterialProperties;
  ceiling: MaterialProperties;
  door: MaterialProperties;
  window: MaterialProperties;
  outlet: MaterialProperties;
  switch: MaterialProperties;
}

export type ViewMode = 'wireframe' | 'solid' | 'textured';

export type ExportFormat = 'glb' | 'gltf';

export interface ExportOptions {
  format: ExportFormat;
  includeTextures: boolean;
  binary: boolean;
}
