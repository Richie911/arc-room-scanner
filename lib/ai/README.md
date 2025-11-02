# AI Object Detection Service

This directory contains the AI-powered object detection implementation for the Arc Room Scanner application.

## Overview

The detection service uses TensorFlow.js with the COCO-SSD model to perform real-time object detection of architectural elements directly in the browser.

## Architecture

### DetectionService (`detection-service.ts`)

A singleton service that manages the TensorFlow.js model lifecycle and performs object detection.

**Key Features:**
- WebGL/WebGPU backend initialization for optimal performance
- Model loading with progress tracking
- Real-time inference on video frames
- Status change notifications via observer pattern
- FPS tracking and performance monitoring
- Bounding box and confidence score extraction

**Usage:**

```typescript
import { detectionService } from '@/lib/ai/detection-service';

// Load the model
await detectionService.loadModel();

// Subscribe to status changes
const unsubscribe = detectionService.onStatusChange((status) => {
  console.log('Model status:', status.state);
});

// Run detection on a video element
const results = await detectionService.detect(videoElement, {
  confidenceThreshold: 0.5,
  maxDetections: 20
});

// Clean up
unsubscribe();
await detectionService.dispose();
```

## Detection Utilities

Located in `/lib/detection/`:

### Filters (`filters.ts`)
- `filterByConfidence()` - Filter detections by confidence threshold
- `filterByClass()` - Filter by object class
- `getTopDetections()` - Get top N detections by confidence
- `removeDuplicates()` - Remove overlapping detections using IoU
- `groupByClass()` - Group detections by class type
- `getDetectionStats()` - Calculate detection statistics

### Tracker (`tracker.ts`)
- `ObjectTracker` class for maintaining object consistency across frames
- Uses IoU and position-based matching
- Smoothed confidence scores
- Automatic removal of stale objects

### Position Estimator (`position-estimator.ts`)
- `estimate3DPosition()` - Estimate 3D coordinates from 2D bounding boxes
- `estimateDistance()` - Calculate distance from camera
- `estimateWallPlacement()` - Determine which wall an object is likely on
- `groupByProximity()` - Spatial clustering of detections

## Current Capabilities

### Supported Object Classes
- **Doors** - Directly detected by COCO-SSD
- **Windows** - Limited support (COCO-SSD may detect some windows)
- **People** - Detected by COCO-SSD
- **Furniture** - Various furniture items (chairs, tables, etc.)
- **Outlets** - Placeholder (requires custom model)
- **Switches** - Placeholder (requires custom model)

### Performance
- Optimized for 10-15 FPS detection rate
- Batching and caching to reduce redundant processing
- WebGL acceleration for faster inference
- Configurable detection interval to balance performance vs accuracy

## Limitations & Future Improvements

### Current Limitations
1. **Limited Architectural Elements**: COCO-SSD doesn't directly detect outlets and switches
2. **3D Position Estimation**: Basic estimation without camera calibration
3. **No Custom Training**: Using pre-trained COCO-SSD model
4. **Browser-Only**: No server-side processing option

### Future Enhancements
1. **Custom Model Training**:
   - Train a custom TensorFlow.js model for outlets and switches
   - Fine-tune on architectural element dataset
   - Implement transfer learning from COCO-SSD base

2. **Improved 3D Estimation**:
   - Camera calibration for accurate measurements
   - ARCore/ARKit integration for mobile devices
   - SLAM (Simultaneous Localization and Mapping)
   - Depth estimation from monocular vision

3. **Performance Optimizations**:
   - Web Workers for background processing
   - Model quantization for faster inference
   - Progressive enhancement based on device capabilities
   - Caching strategies for repeated detections

4. **Enhanced Features**:
   - Export detections to 3D scene
   - Historical detection tracking
   - Confidence-based filtering UI
   - Multi-model ensemble for better accuracy

## Integration Example

```typescript
import { useObjectDetection } from '@/hooks/useObjectDetection';

function MyComponent() {
  const {
    detections,
    isDetecting,
    modelStatus,
    isModelReady,
    stats,
    loadModel,
    startDetection,
    stopDetection,
    detectFrame,
  } = useObjectDetection({
    config: {
      confidenceThreshold: 0.5,
      maxDetections: 20,
      detectionInterval: 100,
      enableTracking: true,
      enable3DEstimation: true,
    },
    enableAutoLoad: true,
  });

  // Use detections in your UI
  return (
    <div>
      <video ref={videoRef} />
      {detections.map(detection => (
        <div key={detection.id}>
          {detection.class}: {detection.confidence}
        </div>
      ))}
    </div>
  );
}
```

## Technical Notes

### Model Loading
The COCO-SSD model is loaded from TensorFlow Hub and cached by the browser. Initial load may take a few seconds depending on network speed.

### Browser Compatibility
- Chrome 58+ (WebGL support)
- Firefox 52+
- Safari 11+
- Edge 79+

### Memory Management
The service automatically manages TensorFlow.js tensors to prevent memory leaks. Always call `dispose()` when done to free GPU memory.

### Error Handling
The service includes comprehensive error handling for:
- Model loading failures
- WebGL initialization errors
- Invalid input data
- Out of memory errors

## License

Part of the Arc Room Scanner project.
