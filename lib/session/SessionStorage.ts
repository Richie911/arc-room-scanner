import type { SavedSession } from './ScanningSession';

const STORAGE_KEY = 'arc-room-scanner-sessions';

/**
 * Manages persistence of scanning sessions to localStorage
 */
export class SessionStorage {
  /**
   * Save a session to localStorage
   */
  public static saveSession(session: SavedSession): void {
    try {
      const sessions = this.getAllSessions();

      // Update or add session
      const existingIndex = sessions.findIndex(s => s.metadata.id === session.metadata.id);

      if (existingIndex >= 0) {
        sessions[existingIndex] = session;
      } else {
        sessions.push(session);
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error('Failed to save session:', error);
      throw new Error('Failed to save session to storage');
    }
  }

  /**
   * Get all saved sessions
   */
  public static getAllSessions(): SavedSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];

      const sessions = JSON.parse(data) as SavedSession[];

      // Convert date strings back to Date objects
      return sessions.map(session => ({
        ...session,
        metadata: {
          ...session.metadata,
          createdAt: new Date(session.metadata.createdAt),
          updatedAt: new Date(session.metadata.updatedAt),
        },
      }));
    } catch (error) {
      console.error('Failed to load sessions:', error);
      return [];
    }
  }

  /**
   * Get a specific session by ID
   */
  public static getSession(sessionId: string): SavedSession | null {
    const sessions = this.getAllSessions();
    return sessions.find(s => s.metadata.id === sessionId) || null;
  }

  /**
   * Delete a session
   */
  public static deleteSession(sessionId: string): void {
    try {
      const sessions = this.getAllSessions();
      const filtered = sessions.filter(s => s.metadata.id !== sessionId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Failed to delete session:', error);
      throw new Error('Failed to delete session from storage');
    }
  }

  /**
   * Clear all sessions
   */
  public static clearAll(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear sessions:', error);
    }
  }

  /**
   * Get storage usage info
   */
  public static getStorageInfo(): {
    sessionCount: number;
    estimatedSize: number;
  } {
    const sessions = this.getAllSessions();
    const data = localStorage.getItem(STORAGE_KEY) || '';

    return {
      sessionCount: sessions.length,
      estimatedSize: new Blob([data]).size,
    };
  }
}
