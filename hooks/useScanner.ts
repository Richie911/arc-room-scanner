import { useState, useCallback } from 'react';
import { useScannerStore } from '@/lib/store';
import { ScanData } from '@/types';

export function useScanner() {
  const {
    isScanning,
    currentScan,
    scans,
    error,
    setScanning,
    setCurrentScan,
    addScan,
    setError,
    resetScanner,
  } = useScannerStore();

  const [progress, setProgress] = useState(0);

  const startScan = useCallback(async () => {
    try {
      setScanning(true);
      setError(null);
      setProgress(0);

      // Simulate scan progress
      const newScan: ScanData = {
        id: `scan-${Date.now()}`,
        timestamp: new Date(),
        imageUrl: '',
      };

      setCurrentScan(newScan);

      // This is where you would integrate actual scanning logic
      // For now, we'll simulate progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setProgress(i);
      }

      addScan(newScan);
      setScanning(false);
      setProgress(100);

      return newScan;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred during scanning';
      setError(errorMessage);
      setScanning(false);
      throw err;
    }
  }, [setScanning, setError, setCurrentScan, addScan]);

  const stopScan = useCallback(() => {
    setScanning(false);
    setProgress(0);
  }, [setScanning]);

  return {
    isScanning,
    currentScan,
    scans,
    error,
    progress,
    startScan,
    stopScan,
    resetScanner,
  };
}
