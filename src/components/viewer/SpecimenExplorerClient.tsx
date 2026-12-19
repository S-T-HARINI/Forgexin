'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type * as THREE from 'three';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Layers,
  Gauge,
  Wrench,
} from 'lucide-react';
import { DynamicSpecimenViewport } from '@/components/three/DynamicSpecimenViewport';
import { SpecimenModelRegistry } from '@/components/three/specimens/SpecimenModelRegistry';
import { ViewportToolbar } from './ViewportToolbar';
import { MotionControlBar } from './MotionControlBar';
import { ExplodeAndSectionControls } from './ExplodeAndSectionControls';
import { AssemblyTreePanel } from './AssemblyTreePanel';
import { VirtualAssemblyWorkshop } from './VirtualAssemblyWorkshop';
import { EngineeringIntelPanel } from './EngineeringIntelPanel';
import { DigitalTwinPanel } from './DigitalTwinPanel';
import { GuidedTourBanner } from './GuidedTourBanner';
import { ExportModal } from './ExportModal';
import { useViewerStore } from '@/store/useViewerStore';
import { useUserStore } from '@/store/useUserStore';
import { CATEGORY_MAP } from '@/data/categories';
import type { SpecimenRecord } from '@/types/specimen';
import { cn } from '@/lib/utils/engineering';

type InspectorTab = 'intel' | 'assembly' | 'twin' | 'workshop';

export function SpecimenExplorerClient({ specimen }: { specimen: SpecimenRecord }) {
  const [tab, setTab] = useState<InspectorTab>('intel');
  const [exportOpen, setExportOpen] = useState(false);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const sceneRef = useRef<THREE.Group | null>(null);

  const initForSpecimen = useViewerStore((s) => s.initForSpecimen);
  const setAssemblyWorkshopMode = useViewerStore((s) => s.setAssemblyWorkshopMode);
  const triggerCameraPreset = useViewerStore((s) => s.triggerCameraPreset);
  const setExplodeFactor = useViewerStore((s) => s.setExplodeFactor);
  const setViewMode = useViewerStore((s) => s.setViewMode);
  const setSelectedPartId = useViewerStore((s) => s.setSelectedPartId);
  const setRpm = useViewerStore((s) => s.setRpm);

  const favorites = useUserStore((s) => s.favorites);
  const toggleFavorite = useUserStore((s) => s.toggleFavorite);
  const recordVisit = useUserStore((s) => s.recordVisit);
  const isFav = favorites.includes(specimen.slug);
  const cat = CATEGORY_MAP[specimen.category];

  useEffect(() => {
    initForSpecimen({
      rpm: specimen.defaultRpm,
      cameraPreset: specimen.defaultCameraPreset,
    });
    recordVisit(specimen.slug);
  }, [specimen.slug, specimen.defaultRpm, specimen.defaultCameraPreset, initForSpecimen, recordVisit]);

  const applyTourStep = (index: number) => {
    const step = specimen.guidedSteps[index];
    if (!step) return;
    setTourIndex(index);
    if (step.cameraPreset) triggerCameraPreset(step.cameraPreset);
    if (step.explodeFactor !== undefined) setExplodeFactor(step.explodeFactor);
    if (step.viewMode) setViewMode(step.viewMode);
    if (step.focusPartId) {
      setSelectedPartId(step.focusPartId);
      setTab('assembly');
    }
    if (step.recommendedRpm) setRpm(step.recommendedRpm);
  };

  const handleStartWorkshop = () => {
    setAssemblyWorkshopMode(true);
    setTab('workshop');
  };

  const handleExitWorkshop = () => {
    setAssemblyWorkshopMode(false);
    setTab('assembly');
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-obsidian">
      {/* Compact Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-steel-border bg-gunmetal/80 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 rounded-lg border border-steel-border bg-obsidian px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-muted hover:text-silver"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Catalogue
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: cat.accentColor }}
              />
              <h1 className="font-display text-base font-bold text-silver sm:text-lg">
                {specimen.name}
              </h1>
              <span className="hidden font-mono text-[10px] text-slate-muted sm:inline">
                {specimen.code}
              </span>
            </div>
            <p className="text-[11px] text-cyan-accent/85">{specimen.subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(specimen.slug)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider transition',
            isFav
              ? 'border-amber-accent/60 bg-amber-accent/15 text-amber-accent'
              : 'border-steel-border bg-obsidian text-slate-muted hover:text-silver'
          )}
        >
          <Bookmark className={cn('h-3.5 w-3.5', isFav && 'fill-amber-accent')} />
          {isFav ? 'Saved' : 'Save'}
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid flex-1 lg:grid-cols-12">
        {/* Left/Center 3D Viewport */}
        <div className="relative flex min-h-[480px] flex-col bg-[#080b11] lg:col-span-8 lg:min-h-[calc(100vh-8.2rem)]">
          <ViewportToolbar
            onOpenExport={() => setExportOpen(true)}
            onStartTour={() => applyTourStep(0)}
          />

          <div className="flex-1">
            <DynamicSpecimenViewport exportGroupRef={sceneRef} distanceScale={1.08} stageY={-2.25}>
              <SpecimenModelRegistry slug={specimen.slug} interactive />
            </DynamicSpecimenViewport>
          </div>

          {/* Bottom Floating Motion + Explode HUD */}
          <div className="pointer-events-none inset-x-3 bottom-3 z-20 space-y-2 p-3 lg:absolute lg:p-0">
            {tourIndex !== null && (
              <GuidedTourBanner
                steps={specimen.guidedSteps}
                activeIndex={tourIndex}
                onPrev={() => applyTourStep(Math.max(0, tourIndex - 1))}
                onNext={() => applyTourStep(Math.min(specimen.guidedSteps.length - 1, tourIndex + 1))}
                onClose={() => setTourIndex(null)}
              />
            )}
            <MotionControlBar specimen={specimen} />
            <ExplodeAndSectionControls />
          </div>
        </div>

        {/* Right Engineering Inspector */}
        <aside className="flex flex-col border-t border-steel-border bg-gunmetal/65 lg:col-span-4 lg:h-[calc(100vh-8.2rem)] lg:border-t-0 lg:border-l">
          {/* Inspector Tabs */}
          <div className="grid grid-cols-4 border-b border-steel-border bg-obsidian/70">
            {[
              { id: 'intel', label: 'Intel', icon: BookOpen },
              { id: 'assembly', label: 'Parts', icon: Layers },
              { id: 'twin', label: 'Twin', icon: Gauge },
              { id: 'workshop', label: 'Build', icon: Wrench },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'workshop') handleStartWorkshop();
                    else {
                      if (tab === 'workshop') setAssemblyWorkshopMode(false);
                      setTab(item.id as InspectorTab);
                    }
                  }}
                  className={cn(
                    'flex items-center justify-center gap-1.5 border-b-2 py-3 font-mono text-[10px] uppercase tracking-wider transition',
                    active
                      ? 'border-amber-accent bg-gunmetal text-amber-accent'
                      : 'border-transparent text-slate-muted hover:text-silver'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {tab === 'intel' && <EngineeringIntelPanel specimen={specimen} />}
            {tab === 'assembly' && (
              <AssemblyTreePanel specimen={specimen} onStartWorkshop={handleStartWorkshop} />
            )}
            {tab === 'twin' && <DigitalTwinPanel specimen={specimen} />}
            {tab === 'workshop' && (
              <VirtualAssemblyWorkshop specimen={specimen} onClose={handleExitWorkshop} />
            )}
          </div>
        </aside>
      </div>

      {exportOpen && (
        <ExportModal
          specimen={specimen}
          sceneRef={sceneRef}
          onClose={() => setExportOpen(false)}
        />
      )}
    </div>
  );
}
