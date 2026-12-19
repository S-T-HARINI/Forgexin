import { create } from 'zustand';
import type {
  CameraPreset,
  ClipAxis,
  LightingPreset,
  ViewMode,
} from '@/types/specimen';
import type { FailureModeId } from '@/types/simulation';

interface ViewerState {
  playing: boolean;
  rpm: number;
  direction: 1 | -1;
  phaseAngle: number; // radians, 0..2PI (or 0..4PI for 4-stroke)
  manualPhaseMode: boolean;

  explodeFactor: number; // 0..1
  viewMode: ViewMode;
  clipAxis: ClipAxis;
  clipOffset: number; // -2..2
  lightingPreset: LightingPreset;

  cameraPreset: CameraPreset;
  cameraTrigger: number;

  selectedPartId: string | null;
  hoveredPartId: string | null;
  isolatedPartId: string | null;
  showVectors: boolean;

  assemblyStep: number | null; // null = show all
  assemblyWorkshopMode: boolean;
  assembledParts: string[];

  activeFailureMode: FailureModeId;
  twinLoadTorquePct: number;
  twinFrictionCoeff: number;
  twinPressureBar: number;

  assistantOpen: boolean;
  commandPaletteOpen: boolean;
  tutorialOpen: boolean;
  tutorialMode: 'modal' | 'docked';
  tutorialStepIndex: number;

  setPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  setRpm: (rpm: number) => void;
  toggleDirection: () => void;
  setDirection: (direction: 1 | -1) => void;
  setPhaseAngle: (angle: number) => void;
  setManualPhaseMode: (manual: boolean) => void;

  setExplodeFactor: (factor: number) => void;
  setViewMode: (mode: ViewMode) => void;
  setClipAxis: (axis: ClipAxis) => void;
  setClipOffset: (offset: number) => void;
  setLightingPreset: (preset: LightingPreset) => void;

  triggerCameraPreset: (preset: CameraPreset) => void;

  setSelectedPartId: (partId: string | null) => void;
  setHoveredPartId: (partId: string | null) => void;
  setIsolatedPartId: (partId: string | null) => void;
  toggleVectors: () => void;
  setShowVectors: (show: boolean) => void;

  setAssemblyStep: (step: number | null) => void;
  setAssemblyWorkshopMode: (enabled: boolean) => void;
  markPartAssembled: (partId: string) => void;
  resetAssemblyWorkshop: () => void;

  setActiveFailureMode: (mode: FailureModeId) => void;
  setTwinLoadTorquePct: (pct: number) => void;
  setTwinFrictionCoeff: (coeff: number) => void;
  setTwinPressureBar: (bar: number) => void;

  setAssistantOpen: (open: boolean) => void;
  toggleAssistant: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  openTutorial: (stepIndex?: number, mode?: 'modal' | 'docked') => void;
  closeTutorial: () => void;
  setTutorialMode: (mode: 'modal' | 'docked') => void;
  setTutorialStepIndex: (index: number) => void;

  initForSpecimen: (opts: { rpm: number; cameraPreset: CameraPreset }) => void;
  resetViewer: () => void;
}

const DEFAULT_VIEWER_VALUES = {
  playing: true,
  rpm: 60,
  direction: 1 as 1 | -1,
  phaseAngle: 0,
  manualPhaseMode: false,
  explodeFactor: 0,
  viewMode: 'solid' as ViewMode,
  clipAxis: 'x' as ClipAxis,
  clipOffset: 0.2,
  lightingPreset: 'studio' as LightingPreset,
  cameraPreset: 'iso' as CameraPreset,
  selectedPartId: null,
  hoveredPartId: null,
  isolatedPartId: null,
  showVectors: false,
  assemblyStep: null,
  assemblyWorkshopMode: false,
  assembledParts: [] as string[],
  activeFailureMode: 'nominal' as FailureModeId,
  twinLoadTorquePct: 65,
  twinFrictionCoeff: 0.06,
  twinPressureBar: 45,
};

export const useViewerStore = create<ViewerState>((set) => ({
  ...DEFAULT_VIEWER_VALUES,
  cameraTrigger: 0,
  assistantOpen: false,
  commandPaletteOpen: false,
  tutorialOpen: false,
  tutorialMode: 'modal',
  tutorialStepIndex: 0,

  setPlaying: (playing) => set({ playing, manualPhaseMode: false }),
  togglePlaying: () =>
    set((s) => ({
      playing: !s.playing,
      manualPhaseMode: s.playing ? s.manualPhaseMode : false,
    })),
  setRpm: (rpm) => set({ rpm }),
  toggleDirection: () => set((s) => ({ direction: s.direction === 1 ? -1 : 1 })),
  setDirection: (direction) => set({ direction }),
  setPhaseAngle: (phaseAngle) => set({ phaseAngle, manualPhaseMode: true, playing: false }),
  setManualPhaseMode: (manualPhaseMode) => set({ manualPhaseMode }),

  setExplodeFactor: (explodeFactor) => set({ explodeFactor }),
  setViewMode: (viewMode) => set({ viewMode }),
  setClipAxis: (clipAxis) => set({ clipAxis }),
  setClipOffset: (clipOffset) => set({ clipOffset }),
  setLightingPreset: (lightingPreset) => set({ lightingPreset }),

  triggerCameraPreset: (cameraPreset) =>
    set((s) => ({ cameraPreset, cameraTrigger: s.cameraTrigger + 1 })),

  setSelectedPartId: (selectedPartId) => set({ selectedPartId }),
  setHoveredPartId: (hoveredPartId) => set({ hoveredPartId }),
  setIsolatedPartId: (isolatedPartId) => set({ isolatedPartId }),
  toggleVectors: () => set((s) => ({ showVectors: !s.showVectors })),
  setShowVectors: (showVectors) => set({ showVectors }),

  setAssemblyStep: (assemblyStep) => set({ assemblyStep }),
  setAssemblyWorkshopMode: (assemblyWorkshopMode) =>
    set({
      assemblyWorkshopMode,
      assembledParts: [],
      explodeFactor: assemblyWorkshopMode ? 0.85 : 0,
      assemblyStep: null,
      isolatedPartId: null,
    }),
  markPartAssembled: (partId) =>
    set((s) => ({
      assembledParts: s.assembledParts.includes(partId)
        ? s.assembledParts
        : [...s.assembledParts, partId],
    })),
  resetAssemblyWorkshop: () => set({ assembledParts: [], explodeFactor: 0.85 }),

  setActiveFailureMode: (activeFailureMode) => set({ activeFailureMode }),
  setTwinLoadTorquePct: (twinLoadTorquePct) => set({ twinLoadTorquePct }),
  setTwinFrictionCoeff: (twinFrictionCoeff) => set({ twinFrictionCoeff }),
  setTwinPressureBar: (twinPressureBar) => set({ twinPressureBar }),

  setAssistantOpen: (assistantOpen) => set({ assistantOpen }),
  toggleAssistant: () => set((s) => ({ assistantOpen: !s.assistantOpen })),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  toggleCommandPalette: () =>
    set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
  openTutorial: (stepIndex, mode = 'modal') =>
    set((s) => ({
      tutorialOpen: true,
      tutorialMode: mode,
      tutorialStepIndex: stepIndex ?? s.tutorialStepIndex,
    })),
  closeTutorial: () => set({ tutorialOpen: false }),
  setTutorialMode: (tutorialMode) => set({ tutorialMode }),
  setTutorialStepIndex: (tutorialStepIndex) => set({ tutorialStepIndex }),

  initForSpecimen: ({ rpm, cameraPreset }) =>
    set((s) => ({
      ...DEFAULT_VIEWER_VALUES,
      rpm,
      cameraPreset,
      cameraTrigger: s.cameraTrigger + 1,
    })),

  resetViewer: () =>
    set((s) => ({
      ...DEFAULT_VIEWER_VALUES,
      cameraTrigger: s.cameraTrigger + 1,
    })),
}));
