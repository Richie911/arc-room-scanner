'use client';

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Scan, Camera, Box, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <header className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Box className="w-12 h-12 text-blue-600 dark:text-blue-400 mr-3" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Arc - Room Scanner
            </h1>
          </div>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Transform your physical spaces into interactive 3D models using cutting-edge AI and computer vision technology.
          </p>
        </header>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16 max-w-5xl mx-auto">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Camera className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white">
              Image Capture
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Capture your room with a simple photo or upload existing images for processing.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="bg-purple-100 dark:bg-purple-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white">
              AI Processing
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Advanced machine learning models detect objects and estimate spatial dimensions.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="bg-green-100 dark:bg-green-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Box className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white">
              3D Visualization
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              View and interact with your room in stunning 3D, powered by Three.js.
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-2xl">
            <h2 className="text-3xl font-bold mb-4 text-slate-900 dark:text-white">
              Ready to scan your space?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8">
              Start creating 3D models of your rooms in seconds. No special equipment required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700" asChild>
                <Link href="/scanner">
                  <Scan className="w-5 h-5 mr-2" />
                  Start Scanning
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto" asChild>
                <Link href="/gallery">
                  View Gallery
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Tech Stack Info */}
        <div className="mt-16 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-500">
            Powered by Next.js, Three.js, TensorFlow.js, and AI
          </p>
        </div>
      </div>
    </div>
  );
}
