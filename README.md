# Arc - Room Scanner

Transform your physical spaces into interactive 3D models using cutting-edge AI and computer vision technology.

## Overview

Arc Room Scanner is a Next.js application that allows users to scan rooms from images and generate 3D models using AI/ML technology. The application leverages TensorFlow.js for object detection and Three.js for 3D visualization.

## Features

- **Image Capture**: Upload images or capture photos of rooms
- **AI Processing**: Advanced machine learning models for object detection and spatial analysis
- **3D Visualization**: Interactive 3D models powered by Three.js
- **Modern UI**: Beautiful, responsive interface built with Tailwind CSS and shadcn/ui

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **3D Rendering**: Three.js, @react-three/fiber, @react-three/drei
- **AI/ML**: TensorFlow.js, COCO-SSD model
- **State Management**: Zustand
- **Icons**: Lucide React

## Project Structure

```
arc-room-scanner/
├── app/                 # Next.js app router
│   ├── page.tsx        # Landing page
│   ├── scanner/        # Scanner page
│   ├── gallery/        # Gallery page
│   └── globals.css     # Global styles
├── components/          # React components
│   ├── ui/             # shadcn/ui components
│   └── scanner/        # Scanner-specific components
├── hooks/              # Custom React hooks
│   └── useScanner.ts   # Scanner hook
├── lib/                # Utilities
│   ├── utils.ts        # Helper functions
│   └── store.ts        # Zustand store
└── types/              # TypeScript types
    └── index.ts        # Type definitions
```

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm, yarn, pnpm, or bun

### Installation

```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Build for Production

```bash
npm run build
npm start
```

## Development

- Edit `app/page.tsx` to modify the landing page
- Add new components in `components/`
- Create custom hooks in `hooks/`
- Define types in `types/`
- Manage global state in `lib/store.ts`

## Roadmap

- [ ] Implement camera capture functionality
- [ ] Integrate TensorFlow.js object detection
- [ ] Build 3D model generation pipeline
- [ ] Add depth estimation
- [ ] Implement room measurement tools
- [ ] Export 3D models (GLB/GLTF format)
- [ ] Add user authentication
- [ ] Cloud storage for scans

## License

MIT
