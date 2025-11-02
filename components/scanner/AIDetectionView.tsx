'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useCameraStream } from '@/hooks/useCameraStream';
import { useObjectDetection } from '@/hooks/useObjectDetection';
import { DetectionOverlay } from './DetectionOverlay';
import { Button } from '@/components/ui/button';
import {
  Camera,
  SwitchCamera,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  X,
  Zap,
  ZapOff,
} from 'lucide-react';
import type { DetectionResult } from '@/types';

interface AIDetectionViewProps {
  onDetectionsChange?: (detections: DetectionResult[]) => void;
  autoStart?: boolean;
  showControls?: boolean;
  className?: string;
}

export function AIDetectionView({
  onDetectionsChange,
  autoStart = false,
  showControls = true,
  className = '',
}: AIDetectionViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [videoSize, setVideoSize] = useState({ width: 0, height: 0 });
  const [showDetectionOverlay, setShowDetectionOverlay] = useState(true);

  const {
    isLoading: isCameraLoading,
    isActive: isCameraActive,
    error: cameraError,
    facingMode,
    hasMultipleCameras,
    startStream,
    stopStream,
    switchCamera,
    attachVideoRef,
  } = useCameraStream({
    facingMode: 'environment',
    width: 1280,
    height: 720,
    frameRate: 30,
  });

  const {
    detections,
    isDetecting,
    modelStatus,
    isModelReady,
    stats,
    error: detectionError,
    startDetection,
    stopDetection,
    detectFrame,
  } = useObjectDetection({
    config: {
      confidenceThreshold: 0.5,
      maxDetections: 20,
      detectionInterval: 100, // 10 FPS
      enableTracking: true,
      enable3DEstimation: true,
    },
    enableAutoLoad: true,
  });

  // Attach video reference
  useEffect(() => {
    if (videoRef.current) {
      attachVideoRef(videoRef.current);
    }
  }, [attachVideoRef]);

  // Auto-start camera if enabled
  useEffect(() => {
    if (autoStart && !isCameraActive && !isCameraLoading && !cameraError) {
      startStream();
    }
  }, [autoStart, isCameraActive, isCameraLoading, cameraError, startStream]);

  // Update video size when metadata loads
  const handleVideoMetadata = useCallback(() => {
    if (videoRef.current) {
      setVideoSize({
        width: videoRef.current.videoWidth,
        height: videoRef.current.videoHeight,
      });
    }
  }, []);

  // Update container size
  useEffect(() => {
    const updateContainerSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({
          width: rect.width,
          height: rect.height,
        });
      }
    };

    updateContainerSize();
    const resizeObserver = new ResizeObserver(updateContainerSize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Start detection when model is ready and camera is active
  useEffect(() => {
    if (isModelReady && isCameraActive && videoSize.width > 0) {
      startDetection();
    } else {
      stopDetection();
    }

    return () => {
      stopDetection();
    };
  }, [isModelReady, isCameraActive, videoSize.width, startDetection, stopDetection]);

  // Detection loop
  useEffect(() => {
    const runDetection = async () => {
      if (
        isDetecting &&
        isCameraActive &&
        videoRef.current &&
        videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA
      ) {
        await detectFrame(videoRef.current);
      }

      animationFrameRef.current = requestAnimationFrame(runDetection);
    };

    if (isDetecting) {
      runDetection();
    }

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isDetecting, isCameraActive, detectFrame]);

  // Notify parent of detection changes
  useEffect(() => {
    if (onDetectionsChange) {
      onDetectionsChange(detections);
    }
  }, [detections, onDetectionsChange]);

  const handleStartCamera = useCallback(async () => {
    try {
      await startStream();
    } catch (err) {
      console.error('Error starting camera:', err);
    }
  }, [startStream]);

  const handleStopCamera = useCallback(() => {
    stopStream();
  }, [stopStream]);

  const handleSwitchCamera = useCallback(async () => {
    try {
      await switchCamera();
    } catch (err) {
      console.error('Error switching camera:', err);
    }
  }, [switchCamera]);

  const toggleDetectionOverlay = useCallback(() => {
    setShowDetectionOverlay(prev => !prev);
  }, []);

  const error = cameraError || detectionError;

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div
        ref={containerRef}
        className="relative w-full h-full bg-black rounded-lg overflow-hidden shadow-2xl"
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedMetadata={handleVideoMetadata}
          className="w-full h-full object-cover"
          style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
        />

        {/* Detection Overlay */}
        {showDetectionOverlay &&
          isCameraActive &&
          videoSize.width > 0 &&
          containerSize.width > 0 && (
            <DetectionOverlay
              detections={detections}
              videoWidth={videoSize.width}
              videoHeight={videoSize.height}
              containerWidth={containerSize.width}
              containerHeight={containerSize.height}
              showLabels={true}
              showConfidence={true}
              highlightArchitectural={true}
            />
          )}

        {/* Loading States */}
        {(isCameraLoading || modelStatus.state === 'loading') && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
            <div className="text-center text-white">
              <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" />
              <p className="text-lg font-medium">
                {isCameraLoading ? 'Initializing camera...' : 'Loading AI model...'}
              </p>
              {modelStatus.loadProgress !== undefined && (
                <p className="text-sm mt-2">{modelStatus.loadProgress}%</p>
              )}
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !isCameraLoading && modelStatus.state !== 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
            <div className="text-center text-white max-w-md px-4">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">
                {cameraError ? 'Camera Error' : 'AI Model Error'}
              </p>
              <p className="text-sm text-slate-300 mb-6">{error}</p>
              {cameraError && (
                <Button onClick={handleStartCamera} variant="default">
                  <Camera className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Inactive State */}
        {!isCameraActive && !isCameraLoading && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
            <div className="text-center text-white">
              <Camera className="w-16 h-16 mx-auto mb-4 text-slate-400" />
              <p className="text-lg font-medium mb-2">AI-Powered Room Scanner</p>
              <p className="text-sm text-slate-400 mb-6">
                Detect doors, windows, and architectural elements in real-time
              </p>
              <Button onClick={handleStartCamera} size="lg">
                <Camera className="w-4 h-4 mr-2" />
                Start Camera
              </Button>
            </div>
          </div>
        )}

        {/* Camera Controls Overlay */}
        {showControls && isCameraActive && (
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
            <div className="flex items-center justify-center gap-4">
              {/* Switch Camera Button */}
              {hasMultipleCameras && (
                <Button
                  onClick={handleSwitchCamera}
                  variant="secondary"
                  size="icon"
                  className="rounded-full w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30"
                  disabled={isCameraLoading}
                >
                  <SwitchCamera className="w-5 h-5 text-white" />
                </Button>
              )}

              {/* Toggle Detection Overlay */}
              <Button
                onClick={toggleDetectionOverlay}
                variant="secondary"
                size="icon"
                className="rounded-full w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30"
              >
                {showDetectionOverlay ? (
                  <Eye className="w-5 h-5 text-white" />
                ) : (
                  <EyeOff className="w-5 h-5 text-white" />
                )}
              </Button>

              {/* Stop Camera Button */}
              <Button
                onClick={handleStopCamera}
                variant="secondary"
                size="icon"
                className="rounded-full w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30"
              >
                <X className="w-5 h-5 text-white" />
              </Button>
            </div>
          </div>
        )}

        {/* Top Status Bar */}
        {showControls && isCameraActive && (
          <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/60 to-transparent">
            <div className="flex items-center justify-between text-white text-xs">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="font-medium">LIVE</span>
                </div>

                {isDetecting && isModelReady && (
                  <div className="flex items-center gap-2 bg-green-500/20 px-2 py-1 rounded-full border border-green-500/30">
                    <Zap className="w-3 h-3 text-green-400" />
                    <span className="text-green-400 font-medium">AI Detecting</span>
                  </div>
                )}

                {!isDetecting && isModelReady && (
                  <div className="flex items-center gap-2 bg-gray-500/20 px-2 py-1 rounded-full border border-gray-500/30">
                    <ZapOff className="w-3 h-3 text-gray-400" />
                    <span className="text-gray-400 font-medium">AI Ready</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                {stats.fps > 0 && (
                  <span className="text-white/70">{Math.round(stats.fps)} FPS</span>
                )}
                {stats.totalDetections > 0 && (
                  <span className="text-white/70">
                    {stats.totalDetections} detection{stats.totalDetections !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Detection Stats Panel */}
        {showControls && isCameraActive && stats.totalDetections > 0 && (
          <div className="absolute top-16 left-4 bg-black/70 backdrop-blur-sm rounded-lg p-3 text-white text-xs max-w-xs">
            <h3 className="font-semibold mb-2">Detected Objects</h3>
            <div className="space-y-1">
              {Object.entries(stats.detectionsByClass).map(([className, count]) => (
                <div key={className} className="flex justify-between items-center">
                  <span className="capitalize">{className}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </div>
            {stats.averageConfidence > 0 && (
              <div className="mt-2 pt-2 border-t border-white/20">
                <div className="flex justify-between items-center">
                  <span>Avg. Confidence</span>
                  <span className="font-medium">
                    {Math.round(stats.averageConfidence * 100)}%
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
