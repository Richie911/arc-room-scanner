import type { DetectionResult, Point3D, BoundingBox } from '@/types';

/**
 * Estimate 3D position from 2D bounding box
 * This is a basic estimation and will need camera calibration for accuracy
 */
export function estimate3DPosition(
  detection: DetectionResult,
  videoWidth: number,
  videoHeight: number,
  options: {
    focalLength?: number;
    assumedRealHeight?: Record<string, number>;
  } = {}
): Point3D {
  const {
    focalLength = 500, // Default focal length in pixels
    assumedRealHeight = {
      door: 2.0, // 2 meters
      window: 1.5, // 1.5 meters
      person: 1.7, // 1.7 meters
      outlet: 0.1, // 10 cm
      switch: 0.1, // 10 cm
    },
  } = options;

  const { boundingBox, class: objectClass } = detection;

  // Calculate center of bounding box in screen coordinates
  const centerX = boundingBox.x + boundingBox.width / 2;
  const centerY = boundingBox.y + boundingBox.height / 2;

  // Convert to normalized device coordinates (-1 to 1)
  const ndcX = (centerX / videoWidth) * 2 - 1;
  const ndcY = -((centerY / videoHeight) * 2 - 1); // Flip Y axis

  // Estimate depth based on object size
  const realHeight = assumedRealHeight[objectClass] || 1.0;
  const pixelHeight = boundingBox.height;

  // Depth estimation using pinhole camera model
  // depth = (realHeight * focalLength) / pixelHeight
  const estimatedDepth = (realHeight * focalLength) / pixelHeight;

  // Convert NDC to world coordinates
  const x = ndcX * estimatedDepth;
  const y = ndcY * estimatedDepth;
  const z = -estimatedDepth; // Negative Z as camera looks down -Z axis

  return { x, y, z };
}

/**
 * Estimate distance from camera based on bounding box size
 */
export function estimateDistance(
  boundingBox: BoundingBox,
  videoWidth: number,
  videoHeight: number,
  objectClass: string
): number {
  const assumedRealHeight: Record<string, number> = {
    door: 2.0,
    window: 1.5,
    person: 1.7,
    outlet: 0.1,
    switch: 0.1,
  };

  const realHeight = assumedRealHeight[objectClass] || 1.0;
  const focalLength = 500; // Default focal length
  const pixelHeight = boundingBox.height;

  return (realHeight * focalLength) / pixelHeight;
}

/**
 * Calculate relative position between two detections
 */
export function calculateRelativePosition(
  detection1: DetectionResult,
  detection2: DetectionResult
): Point3D {
  if (!detection1.position3D || !detection2.position3D) {
    return { x: 0, y: 0, z: 0 };
  }

  return {
    x: detection2.position3D.x - detection1.position3D.x,
    y: detection2.position3D.y - detection1.position3D.y,
    z: detection2.position3D.z - detection1.position3D.z,
  };
}

/**
 * Estimate if object is on a wall based on position
 */
export function estimateWallPlacement(
  detection: DetectionResult,
  videoWidth: number,
  videoHeight: number
): {
  isOnWall: boolean;
  wall: 'left' | 'right' | 'center' | 'floor' | 'ceiling';
  heightRatio: number;
} {
  const { boundingBox } = detection;
  const centerX = boundingBox.x + boundingBox.width / 2;
  const centerY = boundingBox.y + boundingBox.height / 2;

  const xRatio = centerX / videoWidth;
  const yRatio = centerY / videoHeight;

  // Determine which wall the object is likely on
  let wall: 'left' | 'right' | 'center' | 'floor' | 'ceiling';
  if (xRatio < 0.3) {
    wall = 'left';
  } else if (xRatio > 0.7) {
    wall = 'right';
  } else if (yRatio < 0.2) {
    wall = 'ceiling';
  } else if (yRatio > 0.8) {
    wall = 'floor';
  } else {
    wall = 'center';
  }

  // Check if object type is typically on walls
  const wallObjectTypes = ['outlet', 'switch', 'window', 'door'];
  const isOnWall = wallObjectTypes.includes(detection.class);

  return {
    isOnWall,
    wall,
    heightRatio: yRatio,
  };
}

/**
 * Group detections by spatial proximity
 */
export function groupByProximity(
  detections: DetectionResult[],
  threshold: number = 0.2 // 20% of screen width
): DetectionResult[][] {
  const groups: DetectionResult[][] = [];

  for (const detection of detections) {
    let addedToGroup = false;

    for (const group of groups) {
      // Check if detection is close to any member of the group
      for (const member of group) {
        const distance = calculateBoundingBoxDistance(
          detection.boundingBox,
          member.boundingBox
        );

        if (distance < threshold) {
          group.push(detection);
          addedToGroup = true;
          break;
        }
      }

      if (addedToGroup) break;
    }

    if (!addedToGroup) {
      groups.push([detection]);
    }
  }

  return groups;
}

/**
 * Calculate normalized distance between two bounding boxes
 */
function calculateBoundingBoxDistance(box1: BoundingBox, box2: BoundingBox): number {
  const center1 = {
    x: box1.x + box1.width / 2,
    y: box1.y + box1.height / 2,
  };

  const center2 = {
    x: box2.x + box2.width / 2,
    y: box2.y + box2.height / 2,
  };

  return Math.sqrt(
    Math.pow(center1.x - center2.x, 2) + Math.pow(center1.y - center2.y, 2)
  );
}
