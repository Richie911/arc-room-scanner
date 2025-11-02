# Arc Room Scanner - Demo Guide

**Application:** Arc - AI-Powered Room Scanner
**Version:** 1.0.0
**Demo Date:** November 1, 2025
**Hackathon:** Arc Image-to-Model Tool Challenge

---

## Table of Contents
1. [Quick Start](#quick-start)
2. [Demo Script](#demo-script)
3. [Feature Highlights](#feature-highlights)
4. [Technical Demonstration](#technical-demonstration)
5. [Video Recording Guide](#video-recording-guide)
6. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Prerequisites
- Node.js 18+ installed
- Modern web browser (Chrome, Safari, Firefox)
- Webcam or mobile device camera
- HTTPS connection (for camera access in production)

### Running the Application

```bash
# Navigate to project directory
cd /Users/richmondopoku/Code/crazy-ideas/arc-room-scanner

# Install dependencies (if not already done)
npm install

# Start development server
npm run dev

# Open in browser
open http://localhost:3002
```

---

## Demo Script

### 1. Landing Page (30 seconds)

**What to Show:**
- Professional landing page with gradient design
- Three feature cards explaining the app
- Clear call-to-action buttons

**What to Say:**
> "Welcome to Arc Room Scanner - an AI-powered application that transforms your physical spaces into interactive 3D models. The app uses cutting-edge technologies including TensorFlow.js for object detection and Three.js for 3D visualization."

**Actions:**
1. Scroll through the landing page
2. Point out the three main features:
   - Image Capture
   - AI Processing
   - 3D Visualization
3. Hover over the "Start Scanning" button

---

### 2. Scanner Page - Camera Access (1 minute)

**What to Show:**
- Camera permission request
- Live camera feed
- Real-time AI detection overlay
- Detection statistics

**What to Say:**
> "When you click 'Start Scanning', the app requests camera access. All processing happens locally in your browser - no data is sent to external servers. The app uses TensorFlow.js to detect objects like doors, windows, and other architectural elements in real-time."

**Actions:**
1. Click "Start Scanning" button
2. Allow camera permissions when prompted
3. Point camera at a wall or door
4. Show the real-time detection bounding boxes
5. Point out the detection statistics (FPS, object counts)

---

### 3. AI Detection in Action (1 minute)

**What to Show:**
- Real-time object detection
- Bounding boxes and labels
- Confidence scores
- Different object types (doors, windows, etc.)

**What to Say:**
> "As you move the camera, the AI model detects architectural elements and draws bounding boxes around them. You can see the object type and confidence score in real-time. The app runs at 10-15 FPS for optimal performance on mobile devices."

**Actions:**
1. Move camera to show different objects
2. Point camera at a door - show detection
3. Point camera at a window - show detection
4. Toggle the detection overlay on/off using the eye icon
5. Show the live statistics updating

---

### 4. Multi-Wall Scanning Workflow (2 minutes)

**What to Show:**
- Wall progress indicator
- Multi-wall scanning process
- Session statistics
- Real-time 3D preview

**What to Say:**
> "Arc Scanner uses a multi-wall workflow. You scan each wall of your room sequentially - North, East, South, and West. The app tracks your progress and stitches all walls together into a complete 3D room model."

**Actions:**
1. Show "Wall 1 of 4" indicator
2. Scan the first wall (point camera at wall for 5-10 seconds)
3. Click "Next Wall" button
4. Show progress bar updating
5. Demonstrate "Skip Wall" option
6. Toggle "Show 3D Preview" to see the room building in real-time
7. Complete scanning process
8. Click "Finish Scan"

---

### 5. 3D Visualization & Gallery (1.5 minutes)

**What to Show:**
- Gallery page with saved scans
- Interactive 3D room viewer
- Camera controls (orbit, zoom, pan)
- View modes (solid, wireframe, textured)
- Export functionality

**What to Say:**
> "After scanning, your 3D room model is saved to the gallery. You can interact with the model using your mouse or touch - orbit around, zoom in and out, and pan to different angles. The app supports multiple view modes and you can export your models for use in other 3D software."

**Actions:**
1. Navigate to gallery page
2. Click on a saved scan to view
3. Demonstrate camera controls:
   - Left-click drag to orbit
   - Right-click drag to pan
   - Scroll to zoom
4. Toggle view modes (solid → wireframe)
5. Show room statistics (dimensions, object count)
6. Click "Export JSON" to download
7. Demonstrate reset camera button

---

## Feature Highlights

### Core Features

#### 1. Real-Time Camera Access
- Uses MediaDevices API for browser camera access
- Supports front and back camera switching on mobile
- 30 FPS video streaming
- Responsive video display

#### 2. AI-Powered Object Detection
- TensorFlow.js integration
- COCO-SSD pre-trained model
- Detects: doors, windows, furniture, people
- Real-time inference at 10-15 FPS
- Confidence thresholds and filtering

#### 3. Multi-Wall Scanning
- Sequential wall scanning workflow
- Progress tracking (1 of 4, 2 of 4, etc.)
- Automatic corner inference
- Session state management
- LocalStorage persistence

#### 4. 3D Room Modeling
- React Three Fiber for 3D rendering
- PBR (Physically Based Rendering) materials
- Interactive camera controls
- Multiple view modes
- Export capabilities

#### 5. User Interface
- Built with Next.js 14 and shadcn/ui
- Fully responsive (mobile, tablet, desktop)
- Dark mode support
- Professional design
- Accessible components

---

## Technical Demonstration

### Technology Stack

**Frontend Framework:**
- Next.js 14 with App Router
- React 18
- TypeScript

**3D Rendering:**
- Three.js (3D engine)
- React Three Fiber (React renderer)
- React Three Drei (helpers)

**AI/ML:**
- TensorFlow.js 4.22.0
- COCO-SSD object detection model
- WebGL/WebGPU acceleration

**State Management:**
- Zustand (global state)
- React hooks (local state)

**UI Components:**
- shadcn/ui (component library)
- Tailwind CSS (styling)
- Lucide React (icons)

**Storage:**
- localStorage (client-side persistence)
- IndexedDB ready (future enhancement)

### Architecture Highlights

**1. Client-Side Processing**
- All AI processing happens in browser
- No server-side dependencies
- Privacy-focused design
- Works offline after initial load

**2. Performance Optimizations**
- WebGL acceleration for AI inference
- OffscreenCanvas for video processing
- Request Animation Frame for smooth rendering
- Lazy loading of 3D components

**3. Modular Design**
- Custom hooks for reusable logic
- Utility modules for core functionality
- Component-based architecture
- Clear separation of concerns

---

## Video Recording Guide

### Equipment Needed
- Screen recording software (Loom, OBS, QuickTime)
- Webcam or mobile device camera
- Good lighting
- Quiet environment

### Recording Setup

**Option 1: Screen Recording with Webcam**
```bash
# Start the app
npm run dev

# Record your screen showing:
# 1. Browser with app at localhost:3002
# 2. Your webcam feed (picture-in-picture)
```

**Option 2: Mobile Device Demo**
```bash
# Deploy to staging server (requires HTTPS)
# Or use ngrok for local HTTPS tunnel:
npx ngrok http 3002

# Access on mobile device
# Record screen with built-in screen recorder
```

### Recording Script (5 minutes total)

**00:00 - 00:30** - Introduction
- Show landing page
- Explain the project purpose
- Highlight technologies used

**00:30 - 01:30** - Camera & AI Detection
- Start camera
- Show real-time detection
- Demonstrate different objects

**01:30 - 03:30** - Multi-Wall Scanning
- Scan all 4 walls
- Show progress tracking
- Demonstrate 3D preview

**03:30 - 04:30** - 3D Visualization
- Navigate to gallery
- Interact with 3D model
- Show view modes and controls

**04:30 - 05:00** - Conclusion
- Summarize features
- Mention future enhancements
- Thank viewers

### Recording Tips

1. **Prepare Your Environment**
   - Close unnecessary applications
   - Clear browser cache
   - Test camera before recording

2. **Speak Clearly**
   - Explain what you're doing
   - Mention technical features
   - Keep it engaging

3. **Show Real Functionality**
   - Don't use mock data
   - Demonstrate actual camera and AI
   - Show real 3D rendering

4. **Handle Errors Gracefully**
   - If something goes wrong, explain and retry
   - Mention known limitations honestly

5. **Edit for Impact**
   - Cut out long pauses
   - Add text overlays for key points
   - Include background music (optional)

---

## Troubleshooting

### Camera Not Working

**Issue:** Camera permission denied or not detected

**Solutions:**
1. Check browser permissions (Settings → Privacy → Camera)
2. Ensure no other apps are using the camera
3. Try a different browser
4. Use HTTPS (required in production)

```bash
# For local HTTPS testing
npm install -g local-ssl-proxy
local-ssl-proxy --source 3443 --target 3002
```

### AI Model Not Loading

**Issue:** TensorFlow.js fails to initialize

**Solutions:**
1. Check internet connection (model downloads on first use)
2. Clear browser cache
3. Check browser console for errors
4. Ensure WebGL is supported: chrome://gpu

### 3D Scene Not Rendering

**Issue:** Black screen or WebGL errors

**Solutions:**
1. Update graphics drivers
2. Enable hardware acceleration in browser
3. Try a different browser
4. Check GPU compatibility

### Performance Issues

**Issue:** Slow frame rate or laggy interface

**Solutions:**
1. Close other browser tabs
2. Reduce detection frequency in settings
3. Use a more powerful device
4. Clear localStorage to remove old scans

---

## Demo Checklist

### Before Recording
- [ ] Application is running and accessible
- [ ] Camera permissions are set up
- [ ] Good lighting in room
- [ ] Test objects visible (doors, windows)
- [ ] Browser dev tools closed
- [ ] Screen recording software ready
- [ ] Microphone tested

### During Demo
- [ ] Start with landing page
- [ ] Show camera access flow
- [ ] Demonstrate AI detection
- [ ] Complete multi-wall scan
- [ ] Show 3D visualization
- [ ] Demonstrate all controls
- [ ] Mention technologies used
- [ ] Keep within time limit

### After Recording
- [ ] Review footage
- [ ] Edit out errors/pauses
- [ ] Add intro/outro if needed
- [ ] Export in high quality
- [ ] Test playback
- [ ] Upload to platform

---

## Submission Requirements

### Deliverables

1. **Functional Prototype** ✅
   - Web application: localhost:3002 or deployed URL
   - Mobile APK/IPA: Web app works on mobile browsers

2. **Demo Video** ⏳
   - Showcase scanning and detection processes
   - Recommended length: 3-5 minutes
   - Upload to YouTube or Vimeo

3. **Source Code** ✅
   - Location: `/Users/richmondopoku/Code/crazy-ideas/arc-room-scanner`
   - GitHub repository (recommended)
   - Include README.md

---

## Judging Criteria

### Ease of Use (Primary)
- ✅ Simple camera-based scanning
- ✅ Clear visual feedback
- ✅ Intuitive UI with progress indicators
- ✅ Minimal user input required

### Geometric Complexity Handling (Primary)
- ✅ Multi-wall detection
- ✅ Corner inference
- ✅ Object positioning in 3D space
- ⚠️ Currently handles rectangular rooms (can be enhanced)

---

## Next Steps

### Immediate
1. Record demo video
2. Deploy to Vercel/Netlify
3. Create GitHub repository
4. Submit to hackathon

### Short-term
1. Train custom model for outlets/switches
2. Add ARKit/ARCore integration
3. Implement GLTF export
4. Add user tutorials

### Long-term
1. Backend API for cloud storage
2. User accounts
3. Sharing functionality
4. Mobile native apps

---

## Support & Contact

**Project Name:** Arc Room Scanner
**Challenge:** Arc Image-to-Model Tool
**Platform:** Devpost
**Deadline:** November 17, 2025

For questions or issues, refer to:
- README.md
- TEST_REPORT.md
- IMPLEMENTATION_SUMMARY.md
- AI_ROOM_SCANNER_ARCHITECTURE.md

---

**Good luck with your demo and submission!** 🚀
