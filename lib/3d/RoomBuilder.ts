import {
  RoomGeometry,
  RoomDimensions,
  FloorGeometry,
  CeilingGeometry,
  Point3D,
} from '@/types';
import { WallBuilder } from './WallBuilder';

export class RoomBuilder {
  static createDefaultRoom(): RoomGeometry {
    const dimensions: RoomDimensions = {
      width: 4,
      height: 2.5,
      depth: 4,
    };

    return this.createRoom(dimensions);
  }

  static createRoom(dimensions: RoomDimensions): RoomGeometry {
    const { width, height, depth } = dimensions;
    const wallThickness = 0.1;

    const walls = WallBuilder.createAllWalls(width, depth, height, wallThickness);

    const floor: FloorGeometry = {
      position: { x: 0, y: 0, z: 0 },
      width,
      depth,
    };

    const ceiling: CeilingGeometry = {
      position: { x: 0, y: height, z: 0 },
      width,
      depth,
    };

    return {
      dimensions,
      walls,
      floor,
      ceiling,
      objects: [],
    };
  }

  static updateRoomDimensions(
    currentRoom: RoomGeometry,
    newDimensions: RoomDimensions
  ): RoomGeometry {
    return this.createRoom(newDimensions);
  }

  static getRoomBounds(room: RoomGeometry): {
    min: Point3D;
    max: Point3D;
    center: Point3D;
  } {
    const { width, height, depth } = room.dimensions;

    return {
      min: { x: -width / 2, y: 0, z: -depth / 2 },
      max: { x: width / 2, y: height, z: depth / 2 },
      center: { x: 0, y: height / 2, z: 0 },
    };
  }
}
