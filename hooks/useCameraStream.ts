'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { CameraConfig, VideoStreamState, CameraFacingMode } from '@/types';

const DEFAULT_CONFIG: CameraConfig = {
  facingMode: 'environment',
  width: 1920,
  height: 1080,
  frameRate: 30,
};

export function useCameraStream(initialConfig: Partial<CameraConfig> = {}) {
  const [streamState, setStreamState] = useState<VideoStreamState>({
    stream: null,
    isLoading: false,
    isActive: false,
    error: null,
    facingMode: initialConfig.facingMode || DEFAULT_CONFIG.facingMode,
    hasMultipleCameras: false,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const configRef = useRef<CameraConfig>({ ...DEFAULT_CONFIG, ...initialConfig });

  // Check if device has multiple cameras
  const checkMultipleCameras = useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        return false;
      }

      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      return videoDevices.length > 1;
    } catch (error) {
      console.error('Error checking for multiple cameras:', error);
      return false;
    }
  }, []);

  // Start camera stream
  const startStream = useCallback(async (config: Partial<CameraConfig> = {}) => {
    try {
      setStreamState(prev => ({ ...prev, isLoading: true, error: null }));

      // Check for MediaDevices API support
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported in this browser');
      }

      // Merge config
      const finalConfig = { ...configRef.current, ...config };
      configRef.current = finalConfig;

      // Request camera permissions and stream
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: finalConfig.facingMode,
          width: { ideal: finalConfig.width },
          height: { ideal: finalConfig.height },
          frameRate: { ideal: finalConfig.frameRate },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      // Check for multiple cameras
      const hasMultiple = await checkMultipleCameras();

      setStreamState({
        stream,
        isLoading: false,
        isActive: true,
        error: null,
        facingMode: finalConfig.facingMode,
        hasMultipleCameras: hasMultiple,
      });

      // Attach stream to video element if ref is set
      if (videoRef.current && stream) {
        videoRef.current.srcObject = stream;

        // Ensure video plays
        try {
          await videoRef.current.play();
        } catch (playError) {
          console.warn('Video autoplay failed:', playError);
        }
      }

      return stream;
    } catch (error) {
      let errorMessage = 'Failed to access camera';

      if (error instanceof Error) {
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
          errorMessage = 'Camera access denied. Please grant camera permissions.';
        } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
          errorMessage = 'No camera found on this device.';
        } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
          errorMessage = 'Camera is already in use by another application.';
        } else if (error.name === 'OverconstrainedError') {
          errorMessage = 'Camera does not support the requested configuration.';
        } else {
          errorMessage = error.message;
        }
      }

      setStreamState(prev => ({
        ...prev,
        stream: null,
        isLoading: false,
        isActive: false,
        error: errorMessage,
      }));

      throw new Error(errorMessage);
    }
  }, [checkMultipleCameras]);

  // Stop camera stream
  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
      });
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setStreamState(prev => ({
      ...prev,
      stream: null,
      isActive: false,
    }));
  }, []);

  // Switch camera (front/back)
  const switchCamera = useCallback(async () => {
    const newFacingMode: CameraFacingMode =
      streamState.facingMode === 'user' ? 'environment' : 'user';

    // Stop current stream
    stopStream();

    // Start new stream with switched camera
    await startStream({ facingMode: newFacingMode });
  }, [streamState.facingMode, stopStream, startStream]);

  // Attach video element reference
  const attachVideoRef = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;

    if (video && streamRef.current) {
      video.srcObject = streamRef.current;
      video.play().catch(err => console.warn('Video play failed:', err));
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  return {
    ...streamState,
    startStream,
    stopStream,
    switchCamera,
    attachVideoRef,
    config: configRef.current,
  };
}
