import { WallGeometry, Point3D } from '@/types';

export class WallBuilder {
  static createWall(
    id: string,
    direction: 'north' | 'south' | 'east' | 'west',
    roomWidth: number,
    roomDepth: number,
    height: number,
    thickness: number = 0.1
  ): WallGeometry {
    const position: Point3D = { x: 0, y: 0, z: 0 };
    const rotation: Point3D = { x: 0, y: 0, z: 0 };
    let width = 0;

    switch (direction) {
      case 'north':
        position.x = 0;
        position.y = height / 2;
        position.z = -roomDepth / 2;
        rotation.y = 0;
        width = roomWidth;
        break;
      case 'south':
        position.x = 0;
        position.y = height / 2;
        position.z = roomDepth / 2;
        rotation.y = Math.PI;
        width = roomWidth;
        break;
      case 'east':
        position.x = roomWidth / 2;
        position.y = height / 2;
        position.z = 0;
        rotation.y = Math.PI / 2;
        width = roomDepth;
        break;
      case 'west':
        position.x = -roomWidth / 2;
        position.y = height / 2;
        position.z = 0;
        rotation.y = -Math.PI / 2;
        width = roomDepth;
        break;
    }

    return {
      id,
      position,
      rotation,
      width,
      height,
      thickness,
      direction,
    };
  }

  static createAllWalls(
    roomWidth: number,
    roomDepth: number,
    height: number,
    thickness: number = 0.1
  ): WallGeometry[] {
    return [
      this.createWall('wall-north', 'north', roomWidth, roomDepth, height, thickness),
      this.createWall('wall-south', 'south', roomWidth, roomDepth, height, thickness),
      this.createWall('wall-east', 'east', roomWidth, roomDepth, height, thickness),
      this.createWall('wall-west', 'west', roomWidth, roomDepth, height, thickness),
    ];
  }
}
