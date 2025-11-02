import type { DetectionResult, Point3D, WallGeometry, ArchitecturalObject } from '@/types';

export interface WallScan {
  id: string;
  wallNumber: number;
  detections: DetectionResult[];
  timestamp: number;
  direction: 'north' | 'south' | 'east' | 'west';
}

export interface CornerInference {
  wall1: string;
  wall2: string;
  position: Point3D;
  confidence: number;
}

export interface StitchedRoom {
  walls: WallGeometry[];
  objects: ArchitecturalObject[];
  corners: CornerInference[];
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
}

/**
 * Analyzes and stitches together multiple wall scans into a complete room
 */
export class WallStitcher {
  private wallScans: Map<string, WallScan> = new Map();
  private defaultWallHeight = 2.5; // meters
  private defaultWallWidth = 4.0; // meters
  private wallThickness = 0.1; // meters

  /**
   * Add a wall scan to the stitcher
   */
  public addWallScan(scan: WallScan): void {
    this.wallScans.set(scan.id, scan);
  }

  /**
   * Get all wall scans
   */
  public getWallScans(): WallScan[] {
    return Array.from(this.wallScans.values());
  }

  /**
   * Get a specific wall scan
   */
  public getWallScan(id: string): WallScan | undefined {
    return this.wallScans.get(id);
  }

  /**
   * Remove a wall scan
   */
  public removeWallScan(id: string): void {
    this.wallScans.delete(id);
  }

  /**
   * Clear all wall scans
   */
  public clear(): void {
    this.wallScans.clear();
  }

  /**
   * Infer corners between walls based on object positions
   */
  private inferCorners(wallScans: WallScan[]): CornerInference[] {
    const corners: CornerInference[] = [];

    if (wallScans.length < 2) return corners;

    // For simplicity, we create corners at the junctions of walls
    // In a real implementation, this would analyze object positions at frame edges
    for (let i = 0; i < wallScans.length; i++) {
      const wall1 = wallScans[i];
      const wall2 = wallScans[(i + 1) % wallScans.length];

      const cornerPosition = this.calculateCornerPosition(wall1, wall2);

      corners.push({
        wall1: wall1.id,
        wall2: wall2.id,
        position: cornerPosition,
        confidence: this.calculateCornerConfidence(wall1, wall2),
      });
    }

    return corners;
  }

  /**
   * Calculate corner position between two walls
   */
  private calculateCornerPosition(wall1: WallScan, wall2: WallScan): Point3D {
    // Simple corner calculation based on wall directions
    const directions = [wall1.direction, wall2.direction];

    let x = 0, z = 0;

    if (directions.includes('north') && directions.includes('east')) {
      x = this.defaultWallWidth / 2;
      z = -this.defaultWallWidth / 2;
    } else if (directions.includes('north') && directions.includes('west')) {
      x = -this.defaultWallWidth / 2;
      z = -this.defaultWallWidth / 2;
    } else if (directions.includes('south') && directions.includes('east')) {
      x = this.defaultWallWidth / 2;
      z = this.defaultWallWidth / 2;
    } else if (directions.includes('south') && directions.includes('west')) {
      x = -this.defaultWallWidth / 2;
      z = this.defaultWallWidth / 2;
    }

    return { x, y: 0, z };
  }

  /**
   * Calculate confidence score for a corner inference
   */
  private calculateCornerConfidence(wall1: WallScan, wall2: WallScan): number {
    // Base confidence on number of detections near wall edges
    const wall1EdgeDetections = this.countEdgeDetections(wall1);
    const wall2EdgeDetections = this.countEdgeDetections(wall2);

    const totalEdgeDetections = wall1EdgeDetections + wall2EdgeDetections;

    // Normalize to 0-1 scale
    return Math.min(1.0, totalEdgeDetections / 10);
  }

  /**
   * Count detections near the edges of a wall scan
   */
  private countEdgeDetections(wall: WallScan): number {
    const edgeThreshold = 0.2; // 20% from edges
    let count = 0;

    for (const detection of wall.detections) {
      const bbox = detection.boundingBox;
      const centerX = bbox.x + bbox.width / 2;

      // Check if detection is near left or right edge
      if (centerX < edgeThreshold || centerX > 1 - edgeThreshold) {
        count++;
      }
    }

    return count;
  }

  /**
   * Estimate wall dimensions from detections
   */
  private estimateWallDimensions(wall: WallScan): { width: number; height: number } {
    if (wall.detections.length === 0) {
      return { width: this.defaultWallWidth, height: this.defaultWallHeight };
    }

    // Use detections to estimate dimensions
    // For now, use defaults with slight variations based on detection count
    const detectionFactor = Math.min(wall.detections.length / 5, 1.5);

    return {
      width: this.defaultWallWidth * detectionFactor,
      height: this.defaultWallHeight,
    };
  }

  /**
   * Map 2D detections to 3D positions on a wall
   */
  private mapDetectionsTo3D(
    wall: WallScan,
    wallGeometry: WallGeometry
  ): ArchitecturalObject[] {
    const objects: ArchitecturalObject[] = [];

    for (const detection of wall.detections) {
      // Only process architectural elements
      if (!['door', 'window', 'outlet', 'switch'].includes(detection.class)) {
        continue;
      }

      const object = this.detection2DTo3D(detection, wall, wallGeometry);
      if (object) {
        objects.push(object);
      }
    }

    return objects;
  }

  /**
   * Convert a 2D detection to a 3D architectural object
   */
  private detection2DTo3D(
    detection: DetectionResult,
    wall: WallScan,
    wallGeometry: WallGeometry
  ): ArchitecturalObject | null {
    const bbox = detection.boundingBox;

    // Calculate position on the wall
    // Normalize bbox coordinates (assuming they're in 0-1 range)
    const normalizedX = bbox.x + bbox.width / 2;
    const normalizedY = bbox.y + bbox.height / 2;

    // Map to 3D coordinates based on wall direction
    let position: Point3D;
    let rotation: Point3D = { x: 0, y: 0, z: 0 };

    const wallWidth = wallGeometry.width;
    const wallHeight = wallGeometry.height;

    switch (wall.direction) {
      case 'north':
        position = {
          x: (normalizedX - 0.5) * wallWidth,
          y: (1 - normalizedY) * wallHeight,
          z: -wallWidth / 2,
        };
        rotation = { x: 0, y: 0, z: 0 };
        break;
      case 'south':
        position = {
          x: -(normalizedX - 0.5) * wallWidth,
          y: (1 - normalizedY) * wallHeight,
          z: wallWidth / 2,
        };
        rotation = { x: 0, y: Math.PI, z: 0 };
        break;
      case 'east':
        position = {
          x: wallWidth / 2,
          y: (1 - normalizedY) * wallHeight,
          z: (normalizedX - 0.5) * wallWidth,
        };
        rotation = { x: 0, y: Math.PI / 2, z: 0 };
        break;
      case 'west':
        position = {
          x: -wallWidth / 2,
          y: (1 - normalizedY) * wallHeight,
          z: -(normalizedX - 0.5) * wallWidth,
        };
        rotation = { x: 0, y: -Math.PI / 2, z: 0 };
        break;
      default:
        position = { x: 0, y: 0, z: 0 };
    }

    // Determine object dimensions based on type
    const dimensions = this.getObjectDimensions(
      detection.class as 'door' | 'window' | 'outlet' | 'switch'
    );

    return {
      id: detection.id,
      type: detection.class as 'door' | 'window' | 'outlet' | 'switch',
      position,
      rotation,
      dimensions,
      wallId: wallGeometry.id,
    };
  }

  /**
   * Get standard dimensions for architectural objects
   */
  private getObjectDimensions(
    type: 'door' | 'window' | 'outlet' | 'switch'
  ): { width: number; height: number; depth: number } {
    const baseDepth = 0.05;

    switch (type) {
      case 'door':
        return {
          width: 0.9,
          height: 2.0,
          depth: baseDepth,
        };
      case 'window':
        return {
          width: 1.2,
          height: 1.0,
          depth: baseDepth,
        };
      case 'outlet':
        return {
          width: 0.1,
          height: 0.1,
          depth: baseDepth,
        };
      case 'switch':
        return {
          width: 0.08,
          height: 0.12,
          depth: baseDepth,
        };
      default:
        return {
          width: 0.1,
          height: 0.1,
          depth: baseDepth,
        };
    }
  }

  /**
   * Create wall geometry from a wall scan
   */
  private createWallGeometry(wall: WallScan): WallGeometry {
    const dimensions = this.estimateWallDimensions(wall);

    // Calculate wall position based on direction
    let position: Point3D;
    let rotation: Point3D = { x: 0, y: 0, z: 0 };

    const halfWidth = dimensions.width / 2;

    switch (wall.direction) {
      case 'north':
        position = { x: 0, y: dimensions.height / 2, z: -halfWidth };
        rotation = { x: 0, y: 0, z: 0 };
        break;
      case 'south':
        position = { x: 0, y: dimensions.height / 2, z: halfWidth };
        rotation = { x: 0, y: Math.PI, z: 0 };
        break;
      case 'east':
        position = { x: halfWidth, y: dimensions.height / 2, z: 0 };
        rotation = { x: 0, y: Math.PI / 2, z: 0 };
        break;
      case 'west':
        position = { x: -halfWidth, y: dimensions.height / 2, z: 0 };
        rotation = { x: 0, y: -Math.PI / 2, z: 0 };
        break;
    }

    return {
      id: wall.id,
      position,
      rotation,
      width: dimensions.width,
      height: dimensions.height,
      thickness: this.wallThickness,
      direction: wall.direction,
    };
  }

  /**
   * Stitch all wall scans into a complete room
   */
  public stitchRoom(): StitchedRoom {
    const wallScans = this.getWallScans();

    if (wallScans.length === 0) {
      // Return default empty room
      return {
        walls: [],
        objects: [],
        corners: [],
        dimensions: {
          width: this.defaultWallWidth,
          height: this.defaultWallHeight,
          depth: this.defaultWallWidth,
        },
      };
    }

    // Create wall geometries
    const walls: WallGeometry[] = wallScans.map((wall) =>
      this.createWallGeometry(wall)
    );

    // Infer corners
    const corners = this.inferCorners(wallScans);

    // Map detections to 3D objects
    const objects: ArchitecturalObject[] = [];
    for (let i = 0; i < wallScans.length; i++) {
      const wallObjects = this.mapDetectionsTo3D(wallScans[i], walls[i]);
      objects.push(...wallObjects);
    }

    // Calculate room dimensions
    const dimensions = this.calculateRoomDimensions(walls);

    return {
      walls,
      objects,
      corners,
      dimensions,
    };
  }

  /**
   * Calculate overall room dimensions from walls
   */
  private calculateRoomDimensions(walls: WallGeometry[]): {
    width: number;
    height: number;
    depth: number;
  } {
    if (walls.length === 0) {
      return {
        width: this.defaultWallWidth,
        height: this.defaultWallHeight,
        depth: this.defaultWallWidth,
      };
    }

    // Find max dimensions
    let maxWidth = this.defaultWallWidth;
    let maxDepth = this.defaultWallWidth;
    let maxHeight = walls[0]?.height || this.defaultWallHeight;

    for (const wall of walls) {
      if (wall.direction === 'north' || wall.direction === 'south') {
        maxWidth = Math.max(maxWidth, wall.width);
      } else {
        maxDepth = Math.max(maxDepth, wall.width);
      }
      maxHeight = Math.max(maxHeight, wall.height);
    }

    return {
      width: maxWidth,
      height: maxHeight,
      depth: maxDepth,
    };
  }

  /**
   * Get statistics about the current wall scans
   */
  public getStats() {
    const wallScans = this.getWallScans();
    const totalDetections = wallScans.reduce(
      (sum, wall) => sum + wall.detections.length,
      0
    );

    const detectionsByWall = wallScans.map(wall => ({
      wallId: wall.id,
      wallNumber: wall.wallNumber,
      direction: wall.direction,
      detectionCount: wall.detections.length,
    }));

    return {
      wallCount: wallScans.length,
      totalDetections,
      detectionsByWall,
    };
  }
}
