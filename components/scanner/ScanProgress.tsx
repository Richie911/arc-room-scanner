'use client';

import { SessionMetadata } from '@/lib/session';
import { Check, Circle, ArrowRight } from 'lucide-react';

interface ScanProgressProps {
  metadata: SessionMetadata;
  currentDetectionCount: number;
  className?: string;
}

export function ScanProgress({
  metadata,
  currentDetectionCount,
  className = '',
}: ScanProgressProps) {
  const { totalWalls, completedWalls, phase } = metadata;
  const currentWall = completedWalls + (phase === 'scanning' ? 1 : 0);
  const progress = Math.round((completedWalls / totalWalls) * 100);

  // Wall directions for display
  const wallLabels = ['North Wall', 'East Wall', 'South Wall', 'West Wall'];

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg ${className}`}>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
          Scan Progress
        </h2>
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {progress}%
          </span>
        </div>
      </div>

      {/* Current Status */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
              {phase === 'scanning' ? 'Currently Scanning' : phase === 'review' ? 'Review Mode' : 'Complete'}
            </p>
            <p className="text-lg font-bold text-blue-700 dark:text-blue-300">
              {phase === 'scanning' && wallLabels[currentWall - 1]}
              {phase === 'review' && 'All Walls Scanned'}
              {phase === 'complete' && 'Scan Complete'}
            </p>
          </div>
          {phase === 'scanning' && (
            <div className="text-right">
              <p className="text-xs text-blue-800 dark:text-blue-200">
                Detections
              </p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {currentDetectionCount}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Wall Progress Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Walls ({completedWalls} of {totalWalls})
        </h3>

        {Array.from({ length: totalWalls }, (_, index) => {
          const wallNumber = index + 1;
          const isCompleted = wallNumber <= completedWalls;
          const isCurrent = wallNumber === currentWall && phase === 'scanning';

          return (
            <div
              key={wallNumber}
              className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                isCurrent
                  ? 'bg-blue-100 dark:bg-blue-900 border-2 border-blue-500'
                  : isCompleted
                  ? 'bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800'
                  : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {/* Status Icon */}
              <div className="flex-shrink-0">
                {isCompleted ? (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                ) : isCurrent ? (
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center animate-pulse">
                    <Circle className="w-3 h-3 text-white fill-current" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-600 flex items-center justify-center">
                    <Circle className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                  </div>
                )}
              </div>

              {/* Wall Info */}
              <div className="flex-1">
                <p
                  className={`font-medium text-sm ${
                    isCurrent
                      ? 'text-blue-900 dark:text-blue-100'
                      : isCompleted
                      ? 'text-green-900 dark:text-green-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {wallLabels[index]}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isCompleted
                    ? 'Completed'
                    : isCurrent
                    ? 'In Progress'
                    : 'Pending'}
                </p>
              </div>

              {/* Arrow for current */}
              {isCurrent && (
                <ArrowRight className="w-5 h-5 text-blue-500 animate-pulse" />
              )}
            </div>
          );
        })}
      </div>

      {/* Room Preview (simplified top-down view) */}
      <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
        <h3 className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-3 text-center">
          Room Layout
        </h3>
        <div className="relative w-full aspect-square max-w-xs mx-auto">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Room outline */}
            <rect
              x="10"
              y="10"
              width="80"
              height="80"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="text-slate-300 dark:text-slate-600"
            />

            {/* North wall (top) */}
            <line
              x1="10"
              y1="10"
              x2="90"
              y2="10"
              stroke="currentColor"
              strokeWidth="3"
              className={
                completedWalls >= 1
                  ? 'text-green-500'
                  : currentWall === 1
                  ? 'text-blue-500'
                  : 'text-slate-300 dark:text-slate-600'
              }
            />
            <text
              x="50"
              y="7"
              textAnchor="middle"
              className="text-[6px] fill-current text-slate-600 dark:text-slate-400"
            >
              N
            </text>

            {/* East wall (right) */}
            <line
              x1="90"
              y1="10"
              x2="90"
              y2="90"
              stroke="currentColor"
              strokeWidth="3"
              className={
                completedWalls >= 2
                  ? 'text-green-500'
                  : currentWall === 2
                  ? 'text-blue-500'
                  : 'text-slate-300 dark:text-slate-600'
              }
            />
            <text
              x="93"
              y="50"
              textAnchor="start"
              className="text-[6px] fill-current text-slate-600 dark:text-slate-400"
            >
              E
            </text>

            {/* South wall (bottom) */}
            <line
              x1="10"
              y1="90"
              x2="90"
              y2="90"
              stroke="currentColor"
              strokeWidth="3"
              className={
                completedWalls >= 3
                  ? 'text-green-500'
                  : currentWall === 3
                  ? 'text-blue-500'
                  : 'text-slate-300 dark:text-slate-600'
              }
            />
            <text
              x="50"
              y="97"
              textAnchor="middle"
              className="text-[6px] fill-current text-slate-600 dark:text-slate-400"
            >
              S
            </text>

            {/* West wall (left) */}
            <line
              x1="10"
              y1="10"
              x2="10"
              y2="90"
              stroke="currentColor"
              strokeWidth="3"
              className={
                completedWalls >= 4
                  ? 'text-green-500'
                  : currentWall === 4
                  ? 'text-blue-500'
                  : 'text-slate-300 dark:text-slate-600'
              }
            />
            <text
              x="7"
              y="50"
              textAnchor="end"
              className="text-[6px] fill-current text-slate-600 dark:text-slate-400"
            >
              W
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
