import { ArchitecturalObject, WallGeometry, Point3D, Detection } from '@/types';

export class ObjectPlacer {
  static placeObjectOnWall(
    type: 'door' | 'window' | 'outlet' | 'switch',
    wall: WallGeometry,
    relativePosition: { x: number; y: number }
  ): ArchitecturalObject {
    const dimensions = this.getDefaultDimensions(type);

    // Calculate position on the wall
    const position = this.calculateWallPosition(
      wall,
      relativePosition.x,
      relativePosition.y
    );

    return {
      id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      position,
      rotation: { ...wall.rotation },
      dimensions,
      wallId: wall.id,
    };
  }

  static getDefaultDimensions(type: 'door' | 'window' | 'outlet' | 'switch'): {
    width: number;
    height: number;
    depth: number;
  } {
    switch (type) {
      case 'door':
        return { width: 0.9, height: 2.0, depth: 0.05 };
      case 'window':
        return { width: 1.2, height: 1.0, depth: 0.05 };
      case 'outlet':
        return { width: 0.15, height: 0.1, depth: 0.05 };
      case 'switch':
        return { width: 0.1, height: 0.15, depth: 0.05 };
    }
  }

  static calculateWallPosition(
    wall: WallGeometry,
    relativeX: number,
    relativeY: number
  ): Point3D {
    // relativeX and relativeY are in range [0, 1]
    const offsetX = (relativeX - 0.5) * wall.width;
    const offsetY = (relativeY - 0.5) * wall.height;

    // Calculate position based on wall direction
    const position = { ...wall.position };

    switch (wall.direction) {
      case 'north':
        position.x += offsetX;
        position.y += offsetY;
        position.z -= wall.thickness / 2;
        break;
      case 'south':
        position.x -= offsetX;
        position.y += offsetY;
        position.z += wall.thickness / 2;
        break;
      case 'east':
        position.x += wall.thickness / 2;
        position.y += offsetY;
        position.z += offsetX;
        break;
      case 'west':
        position.x -= wall.thickness / 2;
        position.y += offsetY;
        position.z -= offsetX;
        break;
    }

    return position;
  }

  static convertDetectionToObject(
    detection: Detection,
    wall: WallGeometry,
    imageWidth: number,
    imageHeight: number
  ): ArchitecturalObject | null {
    const type = this.mapDetectionClass(detection.class);
    if (!type) return null;

    // Convert bbox to relative position
    const [x, y, width, height] = detection.bbox;
    const relativeX = (x + width / 2) / imageWidth;
    const relativeY = (y + height / 2) / imageHeight;

    return this.placeObjectOnWall(type, wall, { x: relativeX, y: relativeY });
  }

  static mapDetectionClass(
    className: string
  ): 'door' | 'window' | 'outlet' | 'switch' | null {
    const normalized = className.toLowerCase();

    if (normalized.includes('door')) return 'door';
    if (normalized.includes('window')) return 'window';
    if (normalized.includes('outlet')) return 'outlet';
    if (normalized.includes('switch')) return 'switch';

    return null;
  }

  static placeMultipleObjects(
    detections: Detection[],
    walls: WallGeometry[],
    imageWidth: number,
    imageHeight: number
  ): ArchitecturalObject[] {
    const objects: ArchitecturalObject[] = [];

    // For simplicity, place all detected objects on the north wall
    // In a real implementation, you would determine which wall based on camera orientation
    const targetWall = walls.find(w => w.direction === 'north') || walls[0];

    detections.forEach(detection => {
      const obj = this.convertDetectionToObject(
        detection,
        targetWall,
        imageWidth,
        imageHeight
      );
      if (obj) {
        objects.push(obj);
      }
    });

    return objects;
  }
}
