'use client';

import dynamic from 'next/dynamic';
import { Component, type ReactNode } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';
import type { SpecimenCanvasProps } from './SpecimenCanvas';

const DynamicCanvas = dynamic(() => import('./SpecimenCanvas'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#080b11] text-slate-muted">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-amber-accent" />
        <span className="font-mono text-xs uppercase tracking-[0.2em]">
          Initializing 3D Kernel...
        </span>
      </div>
    </div>
  ),
});

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#080b11] p-6 text-center">
          <div className="max-w-sm rounded-xl border border-steel-border bg-gunmetal p-6">
            <AlertTriangle className="mx-auto mb-3 h-7 w-7 text-amber-accent" />
            <h3 className="font-display text-sm font-semibold text-silver">
              WebGL Viewport Unavailable
            </h3>
            <p className="mt-1.5 text-xs text-slate-muted">
              {this.state.message || 'Your browser could not initialize hardware 3D rendering.'}
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function DynamicSpecimenViewport(props: SpecimenCanvasProps) {
  return (
    <WebGLErrorBoundary>
      <DynamicCanvas {...props} />
    </WebGLErrorBoundary>
  );
}
