import type { DetectionResult, ArchitecturalElement } from '@/types';

/**
 * Filter detections by confidence threshold
 */
export function filterByConfidence(
  detections: DetectionResult[],
  threshold: number
): DetectionResult[] {
  return detections.filter(d => d.confidence >= threshold);
}

/**
 * Filter detections by class type
 */
export function filterByClass(
  detections: DetectionResult[],
  classes: ArchitecturalElement[]
): DetectionResult[] {
  return detections.filter(d => classes.includes(d.class));
}

/**
 * Get top N detections by confidence
 */
export function getTopDetections(
  detections: DetectionResult[],
  n: number
): DetectionResult[] {
  return [...detections]
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, n);
}

/**
 * Remove duplicate detections based on IoU (Intersection over Union)
 */
export function removeDuplicates(
  detections: DetectionResult[],
  iouThreshold: number = 0.5
): DetectionResult[] {
  if (detections.length === 0) return [];

  // Sort by confidence (highest first)
  const sorted = [...detections].sort((a, b) => b.confidence - a.confidence);
  const kept: DetectionResult[] = [];

  for (const detection of sorted) {
    let shouldKeep = true;

    for (const keptDetection of kept) {
      // Only compare detections of the same class
      if (detection.class === keptDetection.class) {
        const iou = calculateIoU(detection.boundingBox, keptDetection.boundingBox);
        if (iou > iouThreshold) {
          shouldKeep = false;
          break;
        }
      }
    }

    if (shouldKeep) {
      kept.push(detection);
    }
  }

  return kept;
}

/**
 * Calculate Intersection over Union (IoU) for two bounding boxes
 */
function calculateIoU(
  box1: { x: number; y: number; width: number; height: number },
  box2: { x: number; y: number; width: number; height: number }
): number {
  const x1 = Math.max(box1.x, box2.x);
  const y1 = Math.max(box1.y, box2.y);
  const x2 = Math.min(box1.x + box1.width, box2.x + box2.width);
  const y2 = Math.min(box1.y + box1.height, box2.y + box2.height);

  const intersectionArea = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const box1Area = box1.width * box1.height;
  const box2Area = box2.width * box2.height;
  const unionArea = box1Area + box2Area - intersectionArea;

  return intersectionArea / unionArea;
}

/**
 * Group detections by class
 */
export function groupByClass(
  detections: DetectionResult[]
): Record<ArchitecturalElement, DetectionResult[]> {
  const groups: Partial<Record<ArchitecturalElement, DetectionResult[]>> = {};

  for (const detection of detections) {
    if (!groups[detection.class]) {
      groups[detection.class] = [];
    }
    groups[detection.class]!.push(detection);
  }

  return groups as Record<ArchitecturalElement, DetectionResult[]>;
}

/**
 * Get detection statistics
 */
export function getDetectionStats(detections: DetectionResult[]) {
  const totalDetections = detections.length;
  const detectionsByClass: Record<string, number> = {};
  let totalConfidence = 0;

  for (const detection of detections) {
    detectionsByClass[detection.class] = (detectionsByClass[detection.class] || 0) + 1;
    totalConfidence += detection.confidence;
  }

  return {
    totalDetections,
    detectionsByClass,
    averageConfidence: totalDetections > 0 ? totalConfidence / totalDetections : 0,
  };
}
