import * as cocoSsd from '@tensorflow-models/coco-ssd';
import * as tf from '@tensorflow/tfjs';
import type { DetectionResult, ArchitecturalElement, AIModelStatus } from '@/types';

// COCO-SSD class mapping to our architectural elements
const COCO_TO_ARCHITECTURAL: Record<string, ArchitecturalElement> = {
  'person': 'person',
  'door': 'door',
  // COCO-SSD doesn't have window, outlet, or switch directly
  // We'll need custom models for these later
};

class DetectionService {
  private model: cocoSsd.ObjectDetection | null = null;
  private modelStatus: AIModelStatus = { state: 'idle' };
  private statusListeners: Set<(status: AIModelStatus) => void> = new Set();
  private detectionCache: Map<string, DetectionResult[]> = new Map();
  private lastDetectionTime = 0;
  private detectionCount = 0;
  private fpsHistory: number[] = [];

  constructor() {
    // Attempt to set WebGL backend for better performance
    this.initializeBackend();
  }

  private async initializeBackend(): Promise<void> {
    try {
      // Try to use WebGL backend for better performance
      await tf.setBackend('webgl');
      await tf.ready();
      console.log('TensorFlow.js backend initialized:', tf.getBackend());
    } catch (error) {
      console.warn('WebGL backend failed, falling back to CPU:', error);
      try {
        await tf.setBackend('cpu');
        await tf.ready();
      } catch (cpuError) {
        console.error('Failed to initialize TensorFlow.js backend:', cpuError);
      }
    }
  }

  private updateStatus(status: AIModelStatus): void {
    this.modelStatus = status;
    this.statusListeners.forEach(listener => listener(status));
  }

  public onStatusChange(listener: (status: AIModelStatus) => void): () => void {
    this.statusListeners.add(listener);
    // Immediately call with current status
    listener(this.modelStatus);
    // Return unsubscribe function
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  public getStatus(): AIModelStatus {
    return this.modelStatus;
  }

  public async loadModel(): Promise<void> {
    if (this.model) {
      console.log('Model already loaded');
      return;
    }

    try {
      this.updateStatus({ state: 'loading', loadProgress: 0 });

      // Load COCO-SSD model
      this.model = await cocoSsd.load({
        base: 'mobilenet_v2', // Use MobileNet v2 for better performance on mobile
      });

      this.updateStatus({ state: 'ready', loadProgress: 100 });
      console.log('COCO-SSD model loaded successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load model';
      this.updateStatus({ state: 'error', error: errorMessage });
      console.error('Failed to load COCO-SSD model:', error);
      throw error;
    }
  }

  public async detect(
    input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement | ImageData,
    options: {
      confidenceThreshold?: number;
      maxDetections?: number;
    } = {}
  ): Promise<DetectionResult[]> {
    if (!this.model) {
      throw new Error('Model not loaded. Call loadModel() first.');
    }

    const {
      confidenceThreshold = 0.5,
      maxDetections = 20,
    } = options;

    try {
      this.updateStatus({ state: 'detecting' });

      // Run inference
      const predictions = await this.model.detect(input, maxDetections);

      // Calculate FPS
      const now = performance.now();
      if (this.lastDetectionTime > 0) {
        const fps = 1000 / (now - this.lastDetectionTime);
        this.fpsHistory.push(fps);
        if (this.fpsHistory.length > 30) {
          this.fpsHistory.shift();
        }
      }
      this.lastDetectionTime = now;
      this.detectionCount++;

      // Convert predictions to our format
      const results: DetectionResult[] = predictions
        .filter(pred => pred.score >= confidenceThreshold)
        .map((pred, index) => {
          const architecturalClass = this.mapToArchitecturalElement(pred.class);

          return {
            id: `detection-${Date.now()}-${index}`,
            class: architecturalClass,
            confidence: pred.score,
            boundingBox: {
              x: pred.bbox[0],
              y: pred.bbox[1],
              width: pred.bbox[2],
              height: pred.bbox[3],
            },
            timestamp: now,
          };
        });

      this.updateStatus({ state: 'ready' });
      return results;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Detection failed';
      this.updateStatus({ state: 'error', error: errorMessage });
      console.error('Detection error:', error);
      throw error;
    }
  }

  private mapToArchitecturalElement(cocoClass: string): ArchitecturalElement {
    // Map COCO-SSD classes to our architectural elements
    const mapped = COCO_TO_ARCHITECTURAL[cocoClass];
    if (mapped) return mapped;

    // Heuristic mapping for related classes
    if (cocoClass.includes('chair') || cocoClass.includes('couch') ||
        cocoClass.includes('bed') || cocoClass.includes('table')) {
      return 'furniture';
    }

    // For now, classify unknown objects as 'other'
    // In the future, we can add custom models for outlets and switches
    return 'other';
  }

  public async detectWithPlaceholders(
    input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement | ImageData,
    options: {
      confidenceThreshold?: number;
      maxDetections?: number;
    } = {}
  ): Promise<DetectionResult[]> {
    // Get regular COCO-SSD detections
    const detections = await this.detect(input, options);

    // Add placeholder detections for outlets and switches
    // This is a temporary solution until we train custom models
    // In a real implementation, you would:
    // 1. Train a custom TensorFlow.js model for outlets/switches
    // 2. Use image processing to detect rectangular shapes that might be outlets
    // 3. Use a separate lightweight model for these specific objects

    return detections;
  }

  public getAverageFPS(): number {
    if (this.fpsHistory.length === 0) return 0;
    return this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length;
  }

  public getDetectionCount(): number {
    return this.detectionCount;
  }

  public clearCache(): void {
    this.detectionCache.clear();
  }

  public async dispose(): Promise<void> {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
    this.clearCache();
    this.statusListeners.clear();
    this.updateStatus({ state: 'idle' });
  }

  public isReady(): boolean {
    return this.modelStatus.state === 'ready' || this.modelStatus.state === 'detecting';
  }
}

// Export singleton instance
export const detectionService = new DetectionService();
