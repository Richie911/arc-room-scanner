import type { DetectionResult, RoomGeometry } from '@/types';
import { WallStitcher, WallScan, StitchedRoom } from '@/lib/stitching';

export type ScanPhase = 'setup' | 'scanning' | 'review' | 'complete';

export interface SessionMetadata {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  name: string;
  totalWalls: number;
  completedWalls: number;
  phase: ScanPhase;
}

export interface SavedSession {
  metadata: SessionMetadata;
  wallScans: WallScan[];
  finalRoom?: RoomGeometry;
}

/**
 * Manages the complete scanning workflow and session state
 */
export class ScanningSession {
  private sessionId: string;
  private wallStitcher: WallStitcher;
  private currentWallNumber: number;
  private totalWalls: number;
  private phase: ScanPhase;
  private currentDetections: DetectionResult[];
  private createdAt: Date;
  private updatedAt: Date;
  private sessionName: string;

  constructor(totalWalls: number = 4, sessionName?: string) {
    this.sessionId = this.generateSessionId();
    this.wallStitcher = new WallStitcher();
    this.currentWallNumber = 0;
    this.totalWalls = totalWalls;
    this.phase = 'setup';
    this.currentDetections = [];
    this.createdAt = new Date();
    this.updatedAt = new Date();
    this.sessionName = sessionName || `Room Scan ${new Date().toLocaleDateString()}`;
  }

  /**
   * Generate a unique session ID
   */
  private generateSessionId(): string {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get session metadata
   */
  public getMetadata(): SessionMetadata {
    return {
      id: this.sessionId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      name: this.sessionName,
      totalWalls: this.totalWalls,
      completedWalls: this.wallStitcher.getWallScans().length,
      phase: this.phase,
    };
  }

  /**
   * Set session name
   */
  public setName(name: string): void {
    this.sessionName = name;
    this.updatedAt = new Date();
  }

  /**
   * Start scanning
   */
  public startScanning(): void {
    this.phase = 'scanning';
    this.currentWallNumber = 1;
    this.currentDetections = [];
    this.updatedAt = new Date();
  }

  /**
   * Update current detections for the active wall
   */
  public updateCurrentDetections(detections: DetectionResult[]): void {
    this.currentDetections = detections;
    this.updatedAt = new Date();
  }

  /**
   * Get current wall number (1-based)
   */
  public getCurrentWallNumber(): number {
    return this.currentWallNumber;
  }

  /**
   * Get total number of walls
   */
  public getTotalWalls(): number {
    return this.totalWalls;
  }

  /**
   * Get current phase
   */
  public getPhase(): ScanPhase {
    return this.phase;
  }

  /**
   * Get current detections
   */
  public getCurrentDetections(): DetectionResult[] {
    return this.currentDetections;
  }

  /**
   * Get wall direction based on wall number
   */
  private getWallDirection(wallNumber: number): 'north' | 'south' | 'east' | 'west' {
    const directions: ('north' | 'south' | 'east' | 'west')[] = ['north', 'east', 'south', 'west'];
    return directions[(wallNumber - 1) % 4];
  }

  /**
   * Complete current wall and move to next
   */
  public completeCurrentWall(): boolean {
    if (this.phase !== 'scanning') {
      return false;
    }

    // Create wall scan from current detections
    const wallScan: WallScan = {
      id: `wall-${this.sessionId}-${this.currentWallNumber}`,
      wallNumber: this.currentWallNumber,
      detections: [...this.currentDetections],
      timestamp: Date.now(),
      direction: this.getWallDirection(this.currentWallNumber),
    };

    this.wallStitcher.addWallScan(wallScan);

    // Check if all walls are complete
    if (this.currentWallNumber >= this.totalWalls) {
      this.phase = 'review';
      return true;
    }

    // Move to next wall
    this.currentWallNumber++;
    this.currentDetections = [];
    this.updatedAt = new Date();

    return false;
  }

  /**
   * Go back to previous wall
   */
  public goToPreviousWall(): boolean {
    if (this.currentWallNumber <= 1) {
      return false;
    }

    // Remove the previous wall scan
    const previousWallId = `wall-${this.sessionId}-${this.currentWallNumber - 1}`;
    this.wallStitcher.removeWallScan(previousWallId);

    this.currentWallNumber--;
    this.currentDetections = [];
    this.phase = 'scanning';
    this.updatedAt = new Date();

    return true;
  }

  /**
   * Skip current wall (add empty scan)
   */
  public skipCurrentWall(): boolean {
    // Store current detections
    const savedDetections = this.currentDetections;

    // Clear detections and complete wall
    this.currentDetections = [];
    const isComplete = this.completeCurrentWall();

    // Restore detections for next wall
    if (!isComplete) {
      this.currentDetections = savedDetections;
    }

    return isComplete;
  }

  /**
   * Get progress percentage
   */
  public getProgress(): number {
    const completedWalls = this.wallStitcher.getWallScans().length;
    return Math.round((completedWalls / this.totalWalls) * 100);
  }

  /**
   * Get all completed wall scans
   */
  public getCompletedWalls(): WallScan[] {
    return this.wallStitcher.getWallScans();
  }

  /**
   * Get scan for a specific wall
   */
  public getWallScan(wallNumber: number): WallScan | undefined {
    const wallId = `wall-${this.sessionId}-${wallNumber}`;
    return this.wallStitcher.getWallScan(wallId);
  }

  /**
   * Build the final 3D room model
   */
  public buildRoomModel(): StitchedRoom {
    return this.wallStitcher.stitchRoom();
  }

  /**
   * Complete the scanning session
   */
  public completeScan(): RoomGeometry {
    this.phase = 'complete';
    this.updatedAt = new Date();

    const stitchedRoom = this.buildRoomModel();

    // Convert StitchedRoom to RoomGeometry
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

    return roomGeometry;
  }

  /**
   * Reset session to start over
   */
  public reset(): void {
    this.wallStitcher.clear();
    this.currentWallNumber = 0;
    this.phase = 'setup';
    this.currentDetections = [];
    this.updatedAt = new Date();
  }

  /**
   * Get session statistics
   */
  public getStats() {
    const stitcherStats = this.wallStitcher.getStats();

    return {
      sessionId: this.sessionId,
      sessionName: this.sessionName,
      phase: this.phase,
      currentWall: this.currentWallNumber,
      totalWalls: this.totalWalls,
      progress: this.getProgress(),
      currentDetectionCount: this.currentDetections.length,
      ...stitcherStats,
    };
  }

  /**
   * Serialize session to JSON for storage
   */
  public toJSON(): SavedSession {
    let finalRoom: RoomGeometry | undefined = undefined;

    if (this.phase === 'complete') {
      const stitchedRoom = this.buildRoomModel();
      finalRoom = {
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
    }

    return {
      metadata: this.getMetadata(),
      wallScans: this.getCompletedWalls(),
      finalRoom,
    };
  }

  /**
   * Load session from saved data
   */
  public static fromJSON(saved: SavedSession): ScanningSession {
    const session = new ScanningSession(
      saved.metadata.totalWalls,
      saved.metadata.name
    );

    session.sessionId = saved.metadata.id;
    session.createdAt = new Date(saved.metadata.createdAt);
    session.updatedAt = new Date(saved.metadata.updatedAt);
    session.phase = saved.metadata.phase;
    session.currentWallNumber = saved.metadata.completedWalls;

    // Restore wall scans
    for (const wallScan of saved.wallScans) {
      session.wallStitcher.addWallScan(wallScan);
    }

    return session;
  }
}
