import { Materials, MaterialProperties } from '@/types';

export class TextureManager {
  static getDefaultMaterials(): Materials {
    return {
      wall: {
        color: '#f5f5f0',
        metalness: 0.0,
        roughness: 0.8,
        opacity: 1.0,
        transparent: false,
      },
      floor: {
        color: '#8b7355',
        metalness: 0.1,
        roughness: 0.6,
        opacity: 1.0,
        transparent: false,
      },
      ceiling: {
        color: '#ffffff',
        metalness: 0.0,
        roughness: 0.9,
        opacity: 1.0,
        transparent: false,
      },
      door: {
        color: '#8b4513',
        metalness: 0.2,
        roughness: 0.5,
        opacity: 1.0,
        transparent: false,
      },
      window: {
        color: '#87ceeb',
        metalness: 0.9,
        roughness: 0.1,
        opacity: 0.3,
        transparent: true,
      },
      outlet: {
        color: '#e8e8e8',
        metalness: 0.3,
        roughness: 0.4,
        opacity: 1.0,
        transparent: false,
      },
      switch: {
        color: '#e8e8e8',
        metalness: 0.3,
        roughness: 0.4,
        opacity: 1.0,
        transparent: false,
      },
    };
  }

  static createMaterial(props: MaterialProperties): MaterialProperties {
    return { ...props };
  }

  static updateMaterial(
    current: MaterialProperties,
    updates: Partial<MaterialProperties>
  ): MaterialProperties {
    return { ...current, ...updates };
  }

  static getMaterialForWireframe(
    original: MaterialProperties
  ): MaterialProperties {
    return {
      ...original,
      opacity: 0.3,
      transparent: true,
    };
  }

  static applyViewMode(
    materials: Materials,
    mode: 'wireframe' | 'solid' | 'textured'
  ): Materials {
    if (mode === 'wireframe') {
      return Object.entries(materials).reduce((acc, [key, mat]) => {
        acc[key as keyof Materials] = this.getMaterialForWireframe(mat);
        return acc;
      }, {} as Materials);
    }

    if (mode === 'solid') {
      return Object.entries(materials).reduce((acc, [key, mat]) => {
        acc[key as keyof Materials] = {
          ...mat,
          metalness: 0,
          roughness: 1,
        };
        return acc;
      }, {} as Materials);
    }

    return materials;
  }
}
