import { create } from 'zustand';
import { ScanData } from '@/types';

interface ScannerStore {
  isScanning: boolean;
  currentScan: ScanData | null;
  scans: ScanData[];
  error: string | null;

  setScanning: (isScanning: boolean) => void;
  setCurrentScan: (scan: ScanData | null) => void;
  addScan: (scan: ScanData) => void;
  setError: (error: string | null) => void;
  resetScanner: () => void;
}

export const useScannerStore = create<ScannerStore>((set) => ({
  isScanning: false,
  currentScan: null,
  scans: [],
  error: null,

  setScanning: (isScanning) => set({ isScanning }),
  setCurrentScan: (scan) => set({ currentScan: scan }),
  addScan: (scan) => set((state) => ({ scans: [...state.scans, scan] })),
  setError: (error) => set({ error }),
  resetScanner: () => set({
    isScanning: false,
    currentScan: null,
    error: null,
  }),
}));
