'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useCameraStream } from '@/hooks/useCameraStream';
import { getSharedVideoProcessor } from '@/lib/videoProcessor';
import { Button } from '@/components/ui/button';
import {
  Camera,
  SwitchCamera,
  CircleDot,
  Loader2,
  AlertCircle,
  X,
} from 'lucide-react';
import { CapturedFrame } from '@/types';

interface CameraViewProps {
  onCapture?: (frame: CapturedFrame) => void;
  onStreamReady?: (video: HTMLVideoElement) => void;
  autoStart?: boolean;
  showControls?: boolean;
  className?: string;
}

export function CameraView({
  onCapture,
  onStreamReady,
  autoStart = false,
  showControls = true,
  className = '',
}: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const {
    stream,
    isLoading,
    isActive,
    error,
    facingMode,
    hasMultipleCameras,
    startStream,
    stopStream,
    switchCamera,
    attachVideoRef,
  } = useCameraStream({
    facingMode: 'environment',
    width: 1920,
    height: 1080,
    frameRate: 30,
  });

  // Attach video reference
  useEffect(() => {
    if (videoRef.current) {
      attachVideoRef(videoRef.current);
    }
  }, [attachVideoRef]);

  // Auto-start camera if enabled
  useEffect(() => {
    if (autoStart && !isActive && !isLoading && !error) {
      startStream();
    }
  }, [autoStart, isActive, isLoading, error, startStream]);

  // Notify parent when stream is ready
  useEffect(() => {
    if (isActive && videoRef.current && onStreamReady) {
      onStreamReady(videoRef.current);
    }
  }, [isActive, onStreamReady]);

  // Handle capture button click
  const handleCapture = useCallback(async () => {
    if (!videoRef.current || !isActive) return;

    setIsCapturing(true);

    try {
      const processor = getSharedVideoProcessor();
      const capturedFrame = await processor.captureSnapshot(videoRef.current);

      if (capturedFrame) {
        if (onCapture) {
          onCapture(capturedFrame);
        }

        // Flash effect
        if (containerRef.current) {
          containerRef.current.classList.add('flash');
          setTimeout(() => {
            containerRef.current?.classList.remove('flash');
          }, 200);
        }
      }
    } catch (err) {
      console.error('Error capturing frame:', err);
    } finally {
      setIsCapturing(false);
    }
  }, [isActive, onCapture]);

  // Handle start camera
  const handleStartCamera = useCallback(async () => {
    try {
      await startStream();
    } catch (err) {
      console.error('Error starting camera:', err);
    }
  }, [startStream]);

  // Handle stop camera
  const handleStopCamera = useCallback(() => {
    stopStream();
  }, [stopStream]);

  // Handle switch camera
  const handleSwitchCamera = useCallback(async () => {
    try {
      await switchCamera();
    } catch (err) {
      console.error('Error switching camera:', err);
    }
  }, [switchCamera]);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div
        ref={containerRef}
        className="relative w-full h-full bg-black rounded-lg overflow-hidden shadow-2xl transition-all duration-200"
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
        />

        {/* Loading State */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="text-center text-white">
              <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" />
              <p className="text-lg font-medium">Initializing camera...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
            <div className="text-center text-white max-w-md px-4">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">Camera Error</p>
              <p className="text-sm text-slate-300 mb-6">{error}</p>
              <Button onClick={handleStartCamera} variant="default">
                <Camera className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </div>
          </div>
        )}

        {/* Inactive State */}
        {!isActive && !isLoading && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
            <div className="text-center text-white">
              <Camera className="w-16 h-16 mx-auto mb-4 text-slate-400" />
              <p className="text-lg font-medium mb-6">Camera is not active</p>
              <Button onClick={handleStartCamera} size="lg">
                <Camera className="w-4 h-4 mr-2" />
                Start Camera
              </Button>
            </div>
          </div>
        )}

        {/* Camera Controls Overlay */}
        {showControls && isActive && (
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
            <div className="flex items-center justify-center gap-4">
              {/* Switch Camera Button (only show if multiple cameras available) */}
              {hasMultipleCameras && (
                <Button
                  onClick={handleSwitchCamera}
                  variant="secondary"
                  size="icon"
                  className="rounded-full w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30"
                  disabled={isLoading}
                >
                  <SwitchCamera className="w-5 h-5 text-white" />
                </Button>
              )}

              {/* Capture Button */}
              <Button
                onClick={handleCapture}
                size="icon"
                className="rounded-full w-16 h-16 bg-white hover:bg-white/90 shadow-lg"
                disabled={isCapturing || isLoading}
              >
                {isCapturing ? (
                  <Loader2 className="w-8 h-8 animate-spin text-slate-900" />
                ) : (
                  <CircleDot className="w-8 h-8 text-slate-900" />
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

            {/* Camera Info */}
            <div className="mt-4 text-center">
              <p className="text-xs text-white/70">
                {facingMode === 'user' ? 'Front Camera' : 'Rear Camera'}
              </p>
            </div>
          </div>
        )}

        {/* Top Controls */}
        {showControls && isActive && (
          <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/60 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-xs text-white font-medium">LIVE</span>
              </div>

              {stream && (
                <span className="text-xs text-white/70">
                  {stream.getVideoTracks()[0]?.label || 'Camera Active'}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Flash Effect */}
      <style jsx>{`
        .flash {
          animation: flash 0.2s ease-out;
        }

        @keyframes flash {
          0% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
            filter: brightness(1.5);
          }
          100% {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
