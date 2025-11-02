import { FrameData, CapturedFrame } from '@/types';

/**
 * VideoProcessor - Utility class for extracting and processing frames from video streams
 * Optimized for real-time performance and AI model integration
 */
export class VideoProcessor {
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private lastFrameTime: number = 0;
  private frameCount: number = 0;
  private fps: number = 0;

  constructor() {
    // Create off-screen canvas for processing
    this.canvas = document.createElement('canvas');
    const ctx = this.canvas.getContext('2d', {
      alpha: false, // No transparency needed, improves performance
      willReadFrequently: true, // Optimize for frequent getImageData calls
    });

    if (!ctx) {
      throw new Error('Failed to get 2D context from canvas');
    }

    this.context = ctx;
  }

  /**
   * Extract a frame from the video element
   * @param video - The video element to extract from
   * @returns FrameData object containing ImageData and metadata
   */
  public extractFrame(video: HTMLVideoElement): FrameData | null {
    try {
      // Validate video is ready
      if (video.readyState < video.HAVE_CURRENT_DATA) {
        return null;
      }

      const { videoWidth, videoHeight } = video;

      // Update canvas dimensions if needed
      if (this.canvas.width !== videoWidth || this.canvas.height !== videoHeight) {
        this.canvas.width = videoWidth;
        this.canvas.height = videoHeight;
      }

      // Draw current video frame to canvas
      this.context.drawImage(video, 0, 0, videoWidth, videoHeight);

      // Extract ImageData
      const imageData = this.context.getImageData(0, 0, videoWidth, videoHeight);

      // Update FPS counter
      this.updateFPS();

      return {
        imageData,
        timestamp: Date.now(),
        width: videoWidth,
        height: videoHeight,
      };
    } catch (error) {
      console.error('Error extracting frame:', error);
      return null;
    }
  }

  /**
   * Capture a snapshot from the video as a data URL
   * @param video - The video element to capture from
   * @param format - Image format (default: 'image/jpeg')
   * @param quality - Image quality 0-1 (default: 0.92)
   * @returns Promise resolving to CapturedFrame
   */
  public async captureSnapshot(
    video: HTMLVideoElement,
    format: string = 'image/jpeg',
    quality: number = 0.92
  ): Promise<CapturedFrame | null> {
    try {
      const frameData = this.extractFrame(video);
      if (!frameData) {
        return null;
      }

      // Convert canvas to data URL
      const dataUrl = this.canvas.toDataURL(format, quality);

      // Convert to Blob for more efficient storage/transmission
      const blob = await this.dataURLToBlob(dataUrl);

      return {
        dataUrl,
        timestamp: frameData.timestamp,
        blob,
      };
    } catch (error) {
      console.error('Error capturing snapshot:', error);
      return null;
    }
  }

  /**
   * Extract a frame scaled to specific dimensions (useful for AI model input)
   * @param video - The video element to extract from
   * @param targetWidth - Target width for scaling
   * @param targetHeight - Target height for scaling
   * @returns Scaled FrameData
   */
  public extractScaledFrame(
    video: HTMLVideoElement,
    targetWidth: number,
    targetHeight: number
  ): FrameData | null {
    try {
      if (video.readyState < video.HAVE_CURRENT_DATA) {
        return null;
      }

      // Create temporary canvas for scaling
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = targetWidth;
      tempCanvas.height = targetHeight;

      const tempContext = tempCanvas.getContext('2d', {
        alpha: false,
        willReadFrequently: true,
      });

      if (!tempContext) {
        return null;
      }

      // Draw and scale video frame
      tempContext.drawImage(video, 0, 0, targetWidth, targetHeight);

      // Extract ImageData
      const imageData = tempContext.getImageData(0, 0, targetWidth, targetHeight);

      return {
        imageData,
        timestamp: Date.now(),
        width: targetWidth,
        height: targetHeight,
      };
    } catch (error) {
      console.error('Error extracting scaled frame:', error);
      return null;
    }
  }

  /**
   * Convert ImageData to Tensor-compatible format (normalized float array)
   * @param imageData - ImageData to convert
   * @param normalize - Whether to normalize values to 0-1 range
   * @returns Float32Array suitable for TensorFlow.js
   */
  public imageDataToTensor(imageData: ImageData, normalize: boolean = true): Float32Array {
    const { data, width, height } = imageData;
    const tensorData = new Float32Array(width * height * 3);

    let offset = 0;
    for (let i = 0; i < data.length; i += 4) {
      // Extract RGB values (skip alpha channel)
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Store in tensor format (optionally normalized)
      tensorData[offset++] = normalize ? r / 255 : r;
      tensorData[offset++] = normalize ? g / 255 : g;
      tensorData[offset++] = normalize ? b / 255 : b;
    }

    return tensorData;
  }

  /**
   * Start continuous frame extraction at specified FPS
   * @param video - The video element to extract from
   * @param targetFPS - Target frames per second
   * @param callback - Callback function receiving each frame
   * @returns Function to stop frame extraction
   */
  public startFrameExtraction(
    video: HTMLVideoElement,
    targetFPS: number,
    callback: (frame: FrameData) => void
  ): () => void {
    const interval = 1000 / targetFPS;
    let animationFrameId: number;
    let lastCallTime = 0;

    const extractNextFrame = (currentTime: number) => {
      animationFrameId = requestAnimationFrame(extractNextFrame);

      const elapsed = currentTime - lastCallTime;
      if (elapsed >= interval) {
        lastCallTime = currentTime - (elapsed % interval);

        const frame = this.extractFrame(video);
        if (frame) {
          callback(frame);
        }
      }
    };

    animationFrameId = requestAnimationFrame(extractNextFrame);

    // Return cleanup function
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }

  /**
   * Get current FPS of frame extraction
   * @returns Current frames per second
   */
  public getFPS(): number {
    return this.fps;
  }

  /**
   * Reset FPS counter
   */
  public resetFPS(): void {
    this.frameCount = 0;
    this.lastFrameTime = 0;
    this.fps = 0;
  }

  /**
   * Clean up resources
   */
  public dispose(): void {
    // Clear canvas
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Reset dimensions to free memory
    this.canvas.width = 0;
    this.canvas.height = 0;

    this.resetFPS();
  }

  /**
   * Update FPS counter (internal method)
   */
  private updateFPS(): void {
    this.frameCount++;
    const now = performance.now();

    if (this.lastFrameTime === 0) {
      this.lastFrameTime = now;
      return;
    }

    const elapsed = now - this.lastFrameTime;
    if (elapsed >= 1000) {
      // Update FPS every second
      this.fps = Math.round((this.frameCount * 1000) / elapsed);
      this.frameCount = 0;
      this.lastFrameTime = now;
    }
  }

  /**
   * Convert data URL to Blob (internal method)
   */
  private async dataURLToBlob(dataURL: string): Promise<Blob> {
    return new Promise((resolve, reject) => {
      try {
        const parts = dataURL.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
        const bstr = atob(parts[1]);
        const n = bstr.length;
        const u8arr = new Uint8Array(n);

        for (let i = 0; i < n; i++) {
          u8arr[i] = bstr.charCodeAt(i);
        }

        resolve(new Blob([u8arr], { type: mime }));
      } catch (error) {
        reject(error);
      }
    });
  }
}

/**
 * Singleton instance for shared use across the app
 */
let sharedProcessor: VideoProcessor | null = null;

export function getSharedVideoProcessor(): VideoProcessor {
  if (!sharedProcessor) {
    sharedProcessor = new VideoProcessor();
  }
  return sharedProcessor;
}

export function disposeSharedVideoProcessor(): void {
  if (sharedProcessor) {
    sharedProcessor.dispose();
    sharedProcessor = null;
  }
}
