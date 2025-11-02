// Application constants

export const APP_NAME = 'Arc - Room Scanner';
export const APP_DESCRIPTION = 'Transform your physical spaces into interactive 3D models using cutting-edge AI and computer vision technology.';

// Model settings
export const MODEL_CONFIDENCE_THRESHOLD = 0.5;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

// 3D Scene settings
export const DEFAULT_CAMERA_POSITION: [number, number, number] = [0, 5, 10];
export const DEFAULT_CAMERA_FOV = 75;

// Routes
export const ROUTES = {
  HOME: '/',
  SCANNER: '/scanner',
  GALLERY: '/gallery',
} as const;
