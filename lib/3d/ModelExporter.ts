import { RoomGeometry, ExportOptions } from '@/types';

export class ModelExporter {
  static async exportModel(
    room: RoomGeometry,
    options: ExportOptions = {
      format: 'glb',
      includeTextures: true,
      binary: true,
    }
  ): Promise<Blob> {
    // In a real implementation, this would use a library like three-to-gltf
    // For now, we'll create a simple JSON representation
    const modelData = this.convertToExportFormat(room);

    if (options.format === 'glb') {
      return this.createGLBBlob(modelData);
    } else {
      return this.createGLTFBlob(modelData);
    }
  }

  private static convertToExportFormat(
    room: RoomGeometry
  ): Record<string, unknown> {
    return {
      asset: {
        version: '2.0',
        generator: 'Arc Room Scanner',
      },
      scene: 0,
      scenes: [
        {
          nodes: [0],
        },
      ],
      nodes: [
        {
          name: 'Room',
          children: this.createNodeHierarchy(room),
        },
      ],
      metadata: {
        dimensions: room.dimensions,
        objectCount: room.objects.length,
        exportDate: new Date().toISOString(),
      },
    };
  }

  private static createNodeHierarchy(room: RoomGeometry): number[] {
    // This would create the actual node structure for glTF
    // Simplified for this implementation
    const nodes: number[] = [];

    // Add walls
    room.walls.forEach((_, index) => {
      nodes.push(index + 1);
    });

    return nodes;
  }

  private static createGLBBlob(data: Record<string, unknown>): Blob {
    const jsonString = JSON.stringify(data);
    return new Blob([jsonString], { type: 'model/gltf-binary' });
  }

  private static createGLTFBlob(data: Record<string, unknown>): Blob {
    const jsonString = JSON.stringify(data, null, 2);
    return new Blob([jsonString], { type: 'model/gltf+json' });
  }

  static async downloadModel(
    room: RoomGeometry,
    filename: string,
    options: ExportOptions
  ): Promise<void> {
    const blob = await this.exportModel(room, options);
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.${options.format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
  }

  static generateFilename(scanId: string): string {
    const timestamp = new Date().toISOString().split('T')[0];
    return `room-${scanId}-${timestamp}`;
  }
}
