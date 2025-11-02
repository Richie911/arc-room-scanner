import { useState, useEffect, useCallback, useRef } from 'react';
import { detectionService } from '@/lib/ai/detection-service';
import { ObjectTracker } from '@/lib/detection/tracker';
import { filterByConfidence, removeDuplicates, getDetectionStats } from '@/lib/detection/filters';
import { estimate3DPosition } from '@/lib/detection/position-estimator';
import type {
  DetectionResult,
  DetectionConfig,
  DetectionStats,
  AIModelStatus,
} from '@/types';

interface UseObjectDetectionOptions {
  config?: Partial<DetectionConfig>;
  autoStart?: boolean;
  enableAutoLoad?: boolean;
}

const DEFAULT_CONFIG: DetectionConfig = {
  confidenceThreshold: 0.5,
  maxDetections: 20,
  detectionInterval: 100, // 10 FPS
  enableTracking: true,
  enable3DEstimation: true,
};

export function useObjectDetection(options: UseObjectDetectionOptions = {}) {
  const {
    config: userConfig = {},
    autoStart = false,
    enableAutoLoad = true,
  } = options;

  const config = { ...DEFAULT_CONFIG, ...userConfig };

  const [detections, setDetections] = useState<DetectionResult[]>([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [modelStatus, setModelStatus] = useState<AIModelStatus>({ state: 'idle' });
  const [stats, setStats] = useState<DetectionStats>({
    totalDetections: 0,
    detectionsByClass: {},
    averageConfidence: 0,
    fps: 0,
  });
  const [error, setError] = useState<string | null>(null);

  const trackerRef = useRef<ObjectTracker | null>(null);
  const detectionIntervalRef = useRef<number | null>(null);
  const lastDetectionTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const fpsIntervalRef = useRef<number | null>(null);

  // Initialize tracker
  useEffect(() => {
    if (config.enableTracking && !trackerRef.current) {
      trackerRef.current = new ObjectTracker();
    }
  }, [config.enableTracking]);

  // Load model on mount if enabled
  useEffect(() => {
    if (enableAutoLoad) {
      loadModel();
    }
  }, [enableAutoLoad]);

  // Subscribe to model status changes
  useEffect(() => {
    const unsubscribe = detectionService.onStatusChange(setModelStatus);
    return () => {
      unsubscribe();
    };
  }, []);

  // Auto-start detection if enabled
  useEffect(() => {
    if (autoStart && modelStatus.state === 'ready') {
      startDetection();
    }

    return () => {
      stopDetection();
    };
  }, [autoStart, modelStatus.state]);

  // FPS calculation
  useEffect(() => {
    fpsIntervalRef.current = window.setInterval(() => {
      const fps = detectionService.getAverageFPS();
      setStats(prev => ({ ...prev, fps }));
    }, 1000);

    return () => {
      if (fpsIntervalRef.current !== null) {
        clearInterval(fpsIntervalRef.current);
      }
    };
  }, []);

  const loadModel = useCallback(async () => {
    try {
      setError(null);
      await detectionService.loadModel();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load model';
      setError(errorMessage);
      console.error('Failed to load detection model:', err);
    }
  }, []);

  const startDetection = useCallback(() => {
    if (modelStatus.state !== 'ready') {
      console.warn('Model not ready for detection');
      return;
    }

    setIsDetecting(true);
    frameCountRef.current = 0;
  }, [modelStatus.state]);

  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    if (detectionIntervalRef.current !== null) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
  }, []);

  const detectFrame = useCallback(
    async (
      videoElement: HTMLVideoElement | HTMLCanvasElement | HTMLImageElement
    ): Promise<DetectionResult[]> => {
      if (!isDetecting || modelStatus.state !== 'ready') {
        return [];
      }

      // Throttle detection based on interval
      const now = performance.now();
      if (now - lastDetectionTimeRef.current < config.detectionInterval) {
        return detections; // Return cached detections
      }

      try {
        lastDetectionTimeRef.current = now;
        frameCountRef.current++;

        // Run detection
        let rawDetections = await detectionService.detect(videoElement, {
          confidenceThreshold: config.confidenceThreshold,
          maxDetections: config.maxDetections,
        });

        // Filter by confidence
        rawDetections = filterByConfidence(rawDetections, config.confidenceThreshold);

        // Remove duplicates
        rawDetections = removeDuplicates(rawDetections);

        // Apply tracking if enabled
        if (config.enableTracking && trackerRef.current) {
          rawDetections = trackerRef.current.update(rawDetections);
        }

        // Estimate 3D positions if enabled
        if (config.enable3DEstimation && videoElement instanceof HTMLVideoElement) {
          rawDetections = rawDetections.map(detection => ({
            ...detection,
            position3D: estimate3DPosition(
              detection,
              videoElement.videoWidth,
              videoElement.videoHeight
            ),
          }));
        }

        // Update stats
        const detectionStats = getDetectionStats(rawDetections);
        setStats(prev => ({
          ...detectionStats,
          fps: prev.fps,
        }));

        setDetections(rawDetections);
        return rawDetections;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Detection failed';
        setError(errorMessage);
        console.error('Detection error:', err);
        return [];
      }
    },
    [isDetecting, modelStatus.state, config, detections]
  );

  const reset = useCallback(() => {
    setDetections([]);
    setStats({
      totalDetections: 0,
      detectionsByClass: {},
      averageConfidence: 0,
      fps: 0,
    });
    setError(null);
    frameCountRef.current = 0;
    lastDetectionTimeRef.current = 0;

    if (trackerRef.current) {
      trackerRef.current.clear();
    }
  }, []);

  const updateConfig = useCallback((newConfig: Partial<DetectionConfig>) => {
    // This would trigger a re-render with new config
    // In a real implementation, you might want to use a more sophisticated
    // state management solution
  }, []);

  return {
    // Detection results
    detections,
    stats,

    // Model status
    modelStatus,
    isModelReady: modelStatus.state === 'ready',
    isModelLoading: modelStatus.state === 'loading',

    // Detection state
    isDetecting,

    // Error state
    error,

    // Methods
    loadModel,
    startDetection,
    stopDetection,
    detectFrame,
    reset,
    updateConfig,

    // Config
    config,
  };
}
