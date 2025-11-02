'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AIDetectionView } from '@/components/scanner/AIDetectionView';
import { ScanProgress } from '@/components/scanner/ScanProgress';
import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  SkipForward,
  RotateCcw,
  Save,
  Eye,
  Info,
  Zap
} from 'lucide-react';
import type { DetectionResult, RoomGeometry } from '@/types';
import { ScanningSession, SessionStorage } from '@/lib/session';

const RoomViewer = dynamic(
  () => import('@/components/RoomViewer').then((mod) => ({ default: mod.RoomViewer })),
  { ssr: false }
);

export default function ScannerPage() {
  const router = useRouter();
  const [session, setSession] = useState<ScanningSession | null>(null);
  const [detections, setDetections] = useState<DetectionResult[]>([]);
  const [showInfo, setShowInfo] = useState(false);
  const [show3DPreview, setShow3DPreview] = useState(false);
  const [previewRoom, setPreviewRoom] = useState<RoomGeometry | null>(null);
  const sessionRef = useRef<ScanningSession | null>(null);

  // Initialize session
  useEffect(() => {
    const newSession = new ScanningSession(4);
    newSession.startScanning();
    setSession(newSession);
    sessionRef.current = newSession;
  }, []);

  // Update session with current detections
  useEffect(() => {
    if (sessionRef.current) {
      sessionRef.current.updateCurrentDetections(detections);
      // Force re-render by creating a new reference
      setSession(sessionRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detections]);

  const handleDetectionsChange = useCallback((newDetections: DetectionResult[]) => {
    setDetections(newDetections);
  }, []);

  const handleNextWall = useCallback(() => {
    if (!sessionRef.current) return;

    const isComplete = sessionRef.current.completeCurrentWall();

    if (isComplete) {
      // All walls scanned, show review
      setSession(sessionRef.current);
    } else {
      // Move to next wall
      setSession(sessionRef.current);
      setDetections([]);
    }
  }, []);

  const handlePreviousWall = useCallback(() => {
    if (!sessionRef.current) return;

    sessionRef.current.goToPreviousWall();
    setSession(sessionRef.current);
    setDetections([]);
  }, []);

  const handleSkipWall = useCallback(() => {
    if (!sessionRef.current) return;

    const isComplete = sessionRef.current.skipCurrentWall();

    if (isComplete) {
      setSession(sessionRef.current);
    } else {
      setSession(sessionRef.current);
      setDetections([]);
    }
  }, []);

  const handleFinishScan = useCallback(() => {
    if (!sessionRef.current) return;

    try {
      const roomGeometry = sessionRef.current.completeScan();
      const savedSession = sessionRef.current.toJSON();
      savedSession.finalRoom = roomGeometry;

      // Save to storage
      SessionStorage.saveSession(savedSession);

      // Navigate to gallery
      router.push('/gallery');
    } catch (error) {
      console.error('Error finishing scan:', error);
    }
  }, [router]);

  const handleSaveProgress = useCallback(() => {
    if (!sessionRef.current) return;

    try {
      const savedSession = sessionRef.current.toJSON();
      SessionStorage.saveSession(savedSession);
      alert('Progress saved successfully!');
    } catch (error) {
      console.error('Error saving progress:', error);
      alert('Failed to save progress');
    }
  }, []);

  const handleRestart = useCallback(() => {
    if (!sessionRef.current) return;

    const confirmed = confirm('Are you sure you want to restart? All progress will be lost.');
    if (confirmed) {
      sessionRef.current.reset();
      sessionRef.current.startScanning();
      setSession(sessionRef.current);
      setDetections([]);
    }
  }, []);

  const handleToggle3DPreview = useCallback(() => {
    if (!sessionRef.current) return;

    if (!show3DPreview) {
      // Build preview
      const stitchedRoom = sessionRef.current.buildRoomModel();
      const roomGeometry: RoomGeometry = {
        dimensions: stitchedRoom.dimensions,
        walls: stitchedRoom.walls,
        floor: {
          position: { x: 0, y: 0, z: 0 },
          width: stitchedRoom.dimensions.width,
          depth: stitchedRoom.dimensions.depth,
        },
        ceiling: {
          position: { x: 0, y: stitchedRoom.dimensions.height, z: 0 },
          width: stitchedRoom.dimensions.width,
          depth: stitchedRoom.dimensions.depth,
        },
        objects: stitchedRoom.objects,
      };
      setPreviewRoom(roomGeometry);
    }

    setShow3DPreview(!show3DPreview);
  }, [show3DPreview]);

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <p className="text-slate-600 dark:text-slate-400">Loading scanner...</p>
      </div>
    );
  }

  const metadata = session.getMetadata();
  const stats = session.getStats();
  const isScanning = metadata.phase === 'scanning';
  const isReview = metadata.phase === 'review';
  const canGoBack = stats.currentWall > 1;
  const hasCompletedWalls = stats.wallCount > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/">
            <Button variant="ghost">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowInfo(!showInfo)}
            >
              <Info className="w-4 h-4 mr-2" />
              {showInfo ? 'Hide' : 'Show'} Info
            </Button>

            {hasCompletedWalls && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggle3DPreview}
              >
                <Eye className="w-4 h-4 mr-2" />
                {show3DPreview ? 'Hide' : 'Show'} 3D Preview
              </Button>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto">
          {/* Title */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-500 rounded-lg">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
                Multi-Wall Room Scanner
              </h1>
            </div>
            <p className="text-slate-600 dark:text-slate-400">
              Scan each wall of your room. Point your camera and detect architectural elements.
            </p>
          </div>

          {/* Info Panel */}
          {showInfo && (
            <div className="mb-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                    How to Scan Your Room
                  </h3>
                  <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1.5">
                    <li>1. Start with the North wall - point your camera and let AI detect elements</li>
                    <li>2. Click &quot;Next Wall&quot; when you&apos;ve captured enough detections</li>
                    <li>3. Repeat for East, South, and West walls</li>
                    <li>4. Review the 3D preview as you scan</li>
                    <li>5. Click &quot;Finish Scan&quot; to save your complete room model</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {!show3DPreview ? (
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Main Scanner View */}
              <div className="lg:col-span-2 space-y-6">
                {/* AI Detection View */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-lg">
                  <div className="aspect-video w-full">
                    <AIDetectionView
                      onDetectionsChange={handleDetectionsChange}
                      autoStart={false}
                      showControls={true}
                      className="w-full h-full"
                    />
                  </div>
                </div>

                {/* Controls */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
                        Wall Controls
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {isScanning && `Scanning ${stats.currentWall} of ${stats.totalWalls}`}
                        {isReview && 'All walls scanned - Review your model'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isScanning && (
                        <>
                          {canGoBack && (
                            <Button
                              variant="outline"
                              onClick={handlePreviousWall}
                            >
                              <ArrowLeft className="w-4 h-4 mr-2" />
                              Previous
                            </Button>
                          )}

                          <Button
                            variant="outline"
                            onClick={handleSkipWall}
                          >
                            <SkipForward className="w-4 h-4 mr-2" />
                            Skip
                          </Button>

                          <Button
                            variant="default"
                            onClick={handleNextWall}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            Next Wall
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </>
                      )}

                      {isReview && (
                        <Button
                          variant="default"
                          onClick={handleFinishScan}
                          className="bg-green-600 hover:bg-green-700"
                          size="lg"
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Finish Scan
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Additional Controls */}
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSaveProgress}
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Save Progress
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleRestart}
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Restart
                      </Button>

                      <div className="flex-1" />

                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Current detections: {stats.currentDetectionCount}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar - Progress */}
              <div className="space-y-6">
                <ScanProgress
                  metadata={metadata}
                  currentDetectionCount={stats.currentDetectionCount}
                />

                {/* Quick Stats */}
                {stats.wallCount > 0 && (
                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                      Scan Statistics
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          Walls Scanned
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {stats.wallCount} / {stats.totalWalls}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          Total Detections
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {stats.totalDetections}
                        </span>
                      </div>
                      {stats.detectionsByWall.map((wall) => (
                        <div
                          key={wall.wallId}
                          className="flex justify-between items-center text-xs pl-4"
                        >
                          <span className="text-slate-500 dark:text-slate-400 capitalize">
                            {wall.direction} Wall
                          </span>
                          <span className="font-mono text-slate-700 dark:text-slate-300">
                            {wall.detectionCount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* 3D Preview Mode */
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg overflow-hidden">
                <div className="h-[600px]">
                  {previewRoom && (
                    <RoomViewer
                      initialRoom={previewRoom}
                      showControls={true}
                    />
                  )}
                </div>
              </div>

              <div className="flex justify-center gap-4">
                <Button
                  variant="outline"
                  onClick={handleToggle3DPreview}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Scanner
                </Button>

                {isReview && (
                  <Button
                    variant="default"
                    onClick={handleFinishScan}
                    className="bg-green-600 hover:bg-green-700"
                    size="lg"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Finish & Save Scan
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
