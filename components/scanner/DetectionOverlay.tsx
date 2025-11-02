'use client';

import React, { useMemo } from 'react';
import type { DetectionResult, ArchitecturalElement } from '@/types';

interface DetectionOverlayProps {
  detections: DetectionResult[];
  videoWidth: number;
  videoHeight: number;
  containerWidth: number;
  containerHeight: number;
  showLabels?: boolean;
  showConfidence?: boolean;
  highlightArchitectural?: boolean;
}

// Color mapping for different object classes
const CLASS_COLORS: Record<ArchitecturalElement, string> = {
  door: '#10b981', // Green
  window: '#3b82f6', // Blue
  outlet: '#f59e0b', // Amber
  switch: '#f59e0b', // Amber
  person: '#ef4444', // Red
  furniture: '#8b5cf6', // Purple
  other: '#6b7280', // Gray
};

export function DetectionOverlay({
  detections,
  videoWidth,
  videoHeight,
  containerWidth,
  containerHeight,
  showLabels = true,
  showConfidence = true,
  highlightArchitectural = true,
}: DetectionOverlayProps) {
  // Calculate scaling factors to map video coordinates to container coordinates
  const { scaleX, scaleY, offsetX, offsetY } = useMemo(() => {
    const videoAspect = videoWidth / videoHeight;
    const containerAspect = containerWidth / containerHeight;

    let scaleX: number;
    let scaleY: number;
    let offsetX = 0;
    let offsetY = 0;

    if (videoAspect > containerAspect) {
      // Video is wider than container
      scaleX = containerWidth / videoWidth;
      scaleY = scaleX;
      offsetY = (containerHeight - videoHeight * scaleY) / 2;
    } else {
      // Video is taller than container
      scaleY = containerHeight / videoHeight;
      scaleX = scaleY;
      offsetX = (containerWidth - videoWidth * scaleX) / 2;
    }

    return { scaleX, scaleY, offsetX, offsetY };
  }, [videoWidth, videoHeight, containerWidth, containerHeight]);

  const scaledDetections = useMemo(() => {
    return detections.map(detection => {
      const bbox = detection.boundingBox;
      return {
        ...detection,
        scaledBox: {
          x: bbox.x * scaleX + offsetX,
          y: bbox.y * scaleY + offsetY,
          width: bbox.width * scaleX,
          height: bbox.height * scaleY,
        },
      };
    });
  }, [detections, scaleX, scaleY, offsetX, offsetY]);

  const isArchitecturalElement = (className: ArchitecturalElement): boolean => {
    return ['door', 'window', 'outlet', 'switch'].includes(className);
  };

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{ width: containerWidth, height: containerHeight }}
    >
      <svg
        width={containerWidth}
        height={containerHeight}
        className="absolute inset-0"
        style={{ zIndex: 10 }}
      >
        {scaledDetections.map((detection, index) => {
          const { scaledBox } = detection;
          const color = CLASS_COLORS[detection.class] || CLASS_COLORS.other;
          const isArchitectural = isArchitecturalElement(detection.class);
          const strokeWidth = highlightArchitectural && isArchitectural ? 3 : 2;
          const opacity = highlightArchitectural && isArchitectural ? 0.9 : 0.7;

          return (
            <g key={detection.id || index}>
              {/* Bounding box */}
              <rect
                x={scaledBox.x}
                y={scaledBox.y}
                width={scaledBox.width}
                height={scaledBox.height}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth}
                opacity={opacity}
                className="animate-pulse"
                style={{
                  animationDuration: '2s',
                }}
              />

              {/* Corner markers for architectural elements */}
              {highlightArchitectural && isArchitectural && (
                <>
                  {/* Top-left corner */}
                  <line
                    x1={scaledBox.x}
                    y1={scaledBox.y}
                    x2={scaledBox.x + 10}
                    y2={scaledBox.y}
                    stroke={color}
                    strokeWidth={strokeWidth}
                  />
                  <line
                    x1={scaledBox.x}
                    y1={scaledBox.y}
                    x2={scaledBox.x}
                    y2={scaledBox.y + 10}
                    stroke={color}
                    strokeWidth={strokeWidth}
                  />

                  {/* Top-right corner */}
                  <line
                    x1={scaledBox.x + scaledBox.width}
                    y1={scaledBox.y}
                    x2={scaledBox.x + scaledBox.width - 10}
                    y2={scaledBox.y}
                    stroke={color}
                    strokeWidth={strokeWidth}
                  />
                  <line
                    x1={scaledBox.x + scaledBox.width}
                    y1={scaledBox.y}
                    x2={scaledBox.x + scaledBox.width}
                    y2={scaledBox.y + 10}
                    stroke={color}
                    strokeWidth={strokeWidth}
                  />

                  {/* Bottom-left corner */}
                  <line
                    x1={scaledBox.x}
                    y1={scaledBox.y + scaledBox.height}
                    x2={scaledBox.x + 10}
                    y2={scaledBox.y + scaledBox.height}
                    stroke={color}
                    strokeWidth={strokeWidth}
                  />
                  <line
                    x1={scaledBox.x}
                    y1={scaledBox.y + scaledBox.height}
                    x2={scaledBox.x}
                    y2={scaledBox.y + scaledBox.height - 10}
                    stroke={color}
                    strokeWidth={strokeWidth}
                  />

                  {/* Bottom-right corner */}
                  <line
                    x1={scaledBox.x + scaledBox.width}
                    y1={scaledBox.y + scaledBox.height}
                    x2={scaledBox.x + scaledBox.width - 10}
                    y2={scaledBox.y + scaledBox.height}
                    stroke={color}
                    strokeWidth={strokeWidth}
                  />
                  <line
                    x1={scaledBox.x + scaledBox.width}
                    y1={scaledBox.y + scaledBox.height}
                    x2={scaledBox.x + scaledBox.width}
                    y2={scaledBox.y + scaledBox.height - 10}
                    stroke={color}
                    strokeWidth={strokeWidth}
                  />
                </>
              )}
            </g>
          );
        })}
      </svg>

      {/* Labels */}
      {showLabels &&
        scaledDetections.map((detection, index) => {
          const { scaledBox } = detection;
          const color = CLASS_COLORS[detection.class] || CLASS_COLORS.other;
          const isArchitectural = isArchitecturalElement(detection.class);

          return (
            <div
              key={`label-${detection.id || index}`}
              className="absolute transition-all duration-200"
              style={{
                left: scaledBox.x,
                top: scaledBox.y - 30,
                zIndex: 20,
              }}
            >
              <div
                className={`px-2 py-1 rounded text-white text-xs font-medium shadow-lg ${
                  isArchitectural ? 'ring-2 ring-white ring-opacity-50' : ''
                }`}
                style={{
                  backgroundColor: color,
                  opacity: 0.95,
                }}
              >
                <span className="capitalize">{detection.class}</span>
                {showConfidence && (
                  <span className="ml-1 opacity-80">
                    {Math.round(detection.confidence * 100)}%
                  </span>
                )}
                {detection.trackingId && (
                  <span className="ml-1 text-[10px] opacity-70">
                    #{detection.trackingId.slice(-4)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
    </div>
  );
}
