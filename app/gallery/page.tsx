'use client';

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Calendar, Box, Eye, Trash2, Plus } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { SessionStorage, SavedSession } from "@/lib/session";

const RoomViewer = dynamic(
  () => import("@/components/RoomViewer").then((mod) => ({ default: mod.RoomViewer })),
  { ssr: false }
);

export default function GalleryPage() {
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  const loadSessions = useCallback(() => {
    const savedSessions = SessionStorage.getAllSessions();
    // Filter only completed sessions with final room
    const completedSessions = savedSessions.filter(s => s.finalRoom);
    setSessions(completedSessions);

    // Auto-select first session if available
    if (completedSessions.length > 0 && !selectedSessionId) {
      setSelectedSessionId(completedSessions[0].metadata.id);
    }
  }, [selectedSessionId]);

  // Load sessions from storage
  useEffect(() => {
    setIsClient(true);
    loadSessions();
  }, [loadSessions]);

  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    const confirmed = confirm('Are you sure you want to delete this scan?');
    if (confirmed) {
      SessionStorage.deleteSession(sessionId);
      loadSessions();

      if (selectedSessionId === sessionId) {
        setSelectedSessionId(null);
      }
    }
  };

  const handleDownload = (session: SavedSession, e: React.MouseEvent) => {
    e.stopPropagation();

    if (!session.finalRoom) return;

    // Export room data as JSON
    const dataStr = JSON.stringify(session.finalRoom, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${session.metadata.name.replace(/\s+/g, '-')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const selectedSession = sessions.find(s => s.metadata.id === selectedSessionId);
  const hasScans = sessions.length > 0;

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <p className="text-slate-600 dark:text-slate-400">Loading gallery...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-4 text-slate-900 dark:text-white">
                Scan Gallery
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                View all your previously scanned rooms and 3D models.
              </p>
            </div>

            <Link href="/scanner">
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                New Scan
              </Button>
            </Link>
          </div>

          {!hasScans ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg">
              <div className="text-center py-12">
                <Box className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600" />
                <p className="text-slate-500 dark:text-slate-400 mb-4">
                  No scans yet. Start by scanning your first room!
                </p>
                <Link href="/scanner">
                  <Button className="mt-4">
                    Go to Scanner
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Scans List */}
              <div className="lg:col-span-1 space-y-4">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                  Your Scans ({sessions.length})
                </h2>

                <div className="space-y-3">
                  {sessions.map((session) => (
                    <div
                      key={session.metadata.id}
                      className={`bg-white dark:bg-slate-800 rounded-xl p-4 shadow-md cursor-pointer transition-all ${
                        selectedSessionId === session.metadata.id
                          ? 'ring-2 ring-blue-500 dark:ring-blue-400'
                          : 'hover:shadow-lg'
                      }`}
                      onClick={() => setSelectedSessionId(session.metadata.id)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Box className="w-5 h-5 text-blue-500" />
                          <h3 className="font-semibold text-slate-900 dark:text-white">
                            {session.metadata.name}
                          </h3>
                        </div>
                        {selectedSessionId === session.metadata.id && (
                          <Eye className="w-5 h-5 text-blue-500" />
                        )}
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {new Date(session.metadata.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {session.finalRoom && (
                          <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                            <div className="flex justify-between">
                              <span className="text-slate-600 dark:text-slate-400">
                                Size:
                              </span>
                              <span className="font-mono text-xs">
                                {session.finalRoom.dimensions.width.toFixed(1)}m x{' '}
                                {session.finalRoom.dimensions.depth.toFixed(1)}m x{' '}
                                {session.finalRoom.dimensions.height.toFixed(1)}m
                              </span>
                            </div>
                            <div className="flex justify-between mt-1">
                              <span className="text-slate-600 dark:text-slate-400">
                                Objects:
                              </span>
                              <span className="font-mono text-xs">
                                {session.finalRoom.objects.length}
                              </span>
                            </div>
                            <div className="flex justify-between mt-1">
                              <span className="text-slate-600 dark:text-slate-400">
                                Walls:
                              </span>
                              <span className="font-mono text-xs">
                                {session.finalRoom.walls.length}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 mt-3">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={(e) => handleDownload(session, e)}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Export
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                          onClick={(e) => handleDeleteSession(session.metadata.id, e)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3D Viewer */}
              <div className="lg:col-span-2">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg overflow-hidden">
                  {selectedSession && selectedSession.finalRoom ? (
                    <div className="h-[600px]">
                      <RoomViewer
                        initialRoom={selectedSession.finalRoom}
                        scanId={selectedSession.metadata.id}
                        showControls
                      />
                    </div>
                  ) : (
                    <div className="h-[600px] flex items-center justify-center">
                      <div className="text-center">
                        <Box className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600" />
                        <p className="text-slate-500 dark:text-slate-400">
                          Select a scan to view its 3D model
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {selectedSession && (
                  <div className="mt-4 bg-white dark:bg-slate-800 rounded-xl p-4 shadow-md">
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                      Controls
                    </h3>
                    <div className="grid grid-cols-2 gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <div>
                        <span className="font-medium">Rotate:</span> Left click + drag
                      </div>
                      <div>
                        <span className="font-medium">Pan:</span> Right click + drag
                      </div>
                      <div>
                        <span className="font-medium">Zoom:</span> Scroll wheel
                      </div>
                      <div>
                        <span className="font-medium">Toggle View:</span> Click eye icon
                      </div>
                    </div>
                  </div>
                )}

                {selectedSession && selectedSession.finalRoom && (
                  <div className="mt-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3">
                      Scan Details
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-blue-700 dark:text-blue-300 mb-1">Created</p>
                        <p className="font-medium text-blue-900 dark:text-blue-100">
                          {new Date(selectedSession.metadata.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-blue-700 dark:text-blue-300 mb-1">Last Updated</p>
                        <p className="font-medium text-blue-900 dark:text-blue-100">
                          {new Date(selectedSession.metadata.updatedAt).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-blue-700 dark:text-blue-300 mb-1">Walls Scanned</p>
                        <p className="font-medium text-blue-900 dark:text-blue-100">
                          {selectedSession.metadata.completedWalls} / {selectedSession.metadata.totalWalls}
                        </p>
                      </div>
                      <div>
                        <p className="text-blue-700 dark:text-blue-300 mb-1">Status</p>
                        <p className="font-medium text-blue-900 dark:text-blue-100 capitalize">
                          {selectedSession.metadata.phase}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
