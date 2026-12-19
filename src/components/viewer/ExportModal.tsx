'use client';

import { useState, type RefObject } from 'react';
import type * as THREE from 'three';
import { Box, FileJson, X, CheckCircle2, Loader2 } from 'lucide-react';
import type { SpecimenRecord } from '@/types/specimen';
import { exportSceneToGLTF, exportSpecimenDatasheet } from '@/lib/utils/exporters';

export function ExportModal({
  specimen,
  sceneRef,
  onClose,
}: {
  specimen: SpecimenRecord;
  sceneRef: RefObject<THREE.Group | null>;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleGLB = async (binary: boolean) => {
    if (!sceneRef.current) {
      setStatus('error');
      setMessage('3D assembly reference is not ready yet.');
      return;
    }
    try {
      setStatus('busy');
      await exportSceneToGLTF(sceneRef.current, `forgexin-${specimen.slug}`, binary);
      setStatus('done');
      setMessage(`Exported ${binary ? '.glb' : '.gltf'} 3D model successfully.`);
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  const handleJson = () => {
    exportSpecimenDatasheet(specimen);
    setStatus('done');
    setMessage('Exported engineering JSON datasheet.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Export 3D specimen"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-steel-border bg-gunmetal p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-steel-border pb-3">
          <div>
            <h3 className="font-display text-base font-semibold text-silver">
              Export Specimen
            </h3>
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-muted">
              {specimen.code} • {specimen.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-muted hover:text-silver"
            aria-label="Close export modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            disabled={status === 'busy'}
            onClick={() => handleGLB(true)}
            className="flex w-full items-center gap-3 rounded-xl border border-steel-border bg-obsidian p-3.5 text-left transition hover:border-amber-accent/50"
          >
            <Box className="h-5 w-5 text-amber-accent" />
            <div>
              <div className="text-xs font-semibold text-silver">Binary 3D Mesh (.GLB)</div>
              <div className="text-[11px] text-slate-muted">
                Compact interoperable format for Blender, CAD viewers, and AR/VR.
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={status === 'busy'}
            onClick={() => handleGLB(false)}
            className="flex w-full items-center gap-3 rounded-xl border border-steel-border bg-obsidian p-3.5 text-left transition hover:border-cyan-accent/50"
          >
            <Box className="h-5 w-5 text-cyan-accent" />
            <div>
              <div className="text-xs font-semibold text-silver">JSON Scene Graph (.GLTF)</div>
              <div className="text-[11px] text-slate-muted">
                Human-readable geometry hierarchy preserving part names.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handleJson}
            className="flex w-full items-center gap-3 rounded-xl border border-steel-border bg-obsidian p-3.5 text-left transition hover:border-emerald-accent/50"
          >
            <FileJson className="h-5 w-5 text-emerald-accent" />
            <div>
              <div className="text-xs font-semibold text-silver">Engineering Datasheet (.JSON)</div>
              <div className="text-[11px] text-slate-muted">
                Verified specs, equations, BOM hierarchy, and digital twin parameters.
              </div>
            </div>
          </button>
        </div>

        {status !== 'idle' && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-steel-border bg-obsidian px-3 py-2 text-xs text-silver">
            {status === 'busy' && <Loader2 className="h-4 w-4 animate-spin text-amber-accent" />}
            {status === 'done' && <CheckCircle2 className="h-4 w-4 text-emerald-accent" />}
            <span>{status === 'busy' ? 'Generating export file...' : message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
