import type { DetectionResult, BoundingBox } from '@/types';

interface TrackedObject {
  id: string;
  class: string;
  history: DetectionResult[];
  lastSeen: number;
  confidence: number;
}

/**
 * Object tracker for maintaining detection consistency across frames
 */
export class ObjectTracker {
  private trackedObjects: Map<string, TrackedObject> = new Map();
  private nextTrackingId = 0;
  private maxHistoryLength = 10;
  private maxTimeSinceLastSeen = 1000; // ms

  /**
   * Update tracker with new detections
   */
  public update(detections: DetectionResult[]): DetectionResult[] {
    const now = performance.now();
    const updatedDetections: DetectionResult[] = [];

    // Remove stale tracked objects
    this.removeStaleObjects(now);

    // Match new detections with existing tracked objects
    const matchedIds = new Set<string>();

    for (const detection of detections) {
      const matchedTrackingId = this.findBestMatch(detection);

      if (matchedTrackingId) {
        // Update existing tracked object
        const tracked = this.trackedObjects.get(matchedTrackingId)!;
        tracked.history.push(detection);
        if (tracked.history.length > this.maxHistoryLength) {
          tracked.history.shift();
        }
        tracked.lastSeen = now;
        tracked.confidence = this.calculateSmoothedConfidence(tracked.history);

        matchedIds.add(matchedTrackingId);

        updatedDetections.push({
          ...detection,
          trackingId: matchedTrackingId,
          confidence: tracked.confidence,
        });
      } else {
        // Create new tracked object
        const trackingId = `track-${this.nextTrackingId++}`;
        this.trackedObjects.set(trackingId, {
          id: trackingId,
          class: detection.class,
          history: [detection],
          lastSeen: now,
          confidence: detection.confidence,
        });

        updatedDetections.push({
          ...detection,
          trackingId,
        });
      }
    }

    return updatedDetections;
  }

  /**
   * Find the best matching tracked object for a detection
   */
  private findBestMatch(detection: DetectionResult): string | null {
    let bestMatch: string | null = null;
    let bestScore = 0;
    const minMatchScore = 0.3;

    const entries = Array.from(this.trackedObjects.entries());
    for (const [trackingId, tracked] of entries) {
      // Only match objects of the same class
      if (tracked.class !== detection.class) continue;

      const lastDetection = tracked.history[tracked.history.length - 1];
      const score = this.calculateMatchScore(detection, lastDetection);

      if (score > bestScore && score > minMatchScore) {
        bestScore = score;
        bestMatch = trackingId;
      }
    }

    return bestMatch;
  }

  /**
   * Calculate match score between two detections based on IoU and position
   */
  private calculateMatchScore(
    detection1: DetectionResult,
    detection2: DetectionResult
  ): number {
    const iou = this.calculateIoU(detection1.boundingBox, detection2.boundingBox);

    // Calculate center distance
    const center1 = this.getCenter(detection1.boundingBox);
    const center2 = this.getCenter(detection2.boundingBox);
    const distance = Math.sqrt(
      Math.pow(center1.x - center2.x, 2) + Math.pow(center1.y - center2.y, 2)
    );

    // Normalize distance (assuming max distance of 500 pixels)
    const normalizedDistance = Math.max(0, 1 - distance / 500);

    // Weighted combination of IoU and distance
    return 0.7 * iou + 0.3 * normalizedDistance;
  }

  /**
   * Calculate IoU (Intersection over Union) between two bounding boxes
   */
  private calculateIoU(box1: BoundingBox, box2: BoundingBox): number {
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
   * Get center point of a bounding box
   */
  private getCenter(box: BoundingBox): { x: number; y: number } {
    return {
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
    };
  }

  /**
   * Calculate smoothed confidence from detection history
   */
  private calculateSmoothedConfidence(history: DetectionResult[]): number {
    if (history.length === 0) return 0;

    // Use exponential moving average
    let smoothed = history[0].confidence;
    const alpha = 0.3; // Smoothing factor

    for (let i = 1; i < history.length; i++) {
      smoothed = alpha * history[i].confidence + (1 - alpha) * smoothed;
    }

    return smoothed;
  }

  /**
   * Remove objects that haven't been seen recently
   */
  private removeStaleObjects(currentTime: number): void {
    const idsToRemove: string[] = [];

    const entries = Array.from(this.trackedObjects.entries());
    for (const [id, tracked] of entries) {
      if (currentTime - tracked.lastSeen > this.maxTimeSinceLastSeen) {
        idsToRemove.push(id);
      }
    }

    for (const id of idsToRemove) {
      this.trackedObjects.delete(id);
    }
  }

  /**
   * Get all currently tracked objects
   */
  public getTrackedObjects(): TrackedObject[] {
    return Array.from(this.trackedObjects.values());
  }

  /**
   * Clear all tracked objects
   */
  public clear(): void {
    this.trackedObjects.clear();
    this.nextTrackingId = 0;
  }

  /**
   * Get tracking statistics
   */
  public getStats() {
    return {
      totalTracked: this.trackedObjects.size,
      trackedByClass: Array.from(this.trackedObjects.values()).reduce((acc, obj) => {
        acc[obj.class] = (acc[obj.class] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    };
  }
}
