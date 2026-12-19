export interface TutorialStep {
  id: string;
  title: string;
  shortTitle: string;
  category: string;
  summary: string;
  instructions: string[];
  proTip: string;
  keycaps: string[];
  liveHref: string;
  liveLabel: string;
  accentColor: string;
  dockPrompt: string;
}

export interface ShortcutEntry {
  keys: string;
  action: string;
  context: string;
}

export interface LearningTrack {
  id: string;
  audience: string;
  title: string;
  description: string;
  color: string;
  steps: { label: string; href: string }[];
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome-3d',
    title: 'Navigate the 3D Viewport',
    shortTitle: '3D Viewport',
    category: 'Foundations',
    summary:
      'Every FORGEXIN specimen renders procedurally in real-time WebGL with 360° camera freedom, studio reflections, and crisp engineering presets.',
    instructions: [
      'Left-click and drag anywhere inside the canvas to orbit smoothly around the mechanism.',
      'Scroll your mouse wheel or pinch to zoom tightly into tooth flanks, bearings, and linkages.',
      'Right-click and drag (or two-finger drag) to pan laterally across large assemblies.',
      'Use the top-left HUD buttons (ISO, Front, Top, Side, Close) or Reset to snap to orthographic angles.',
      'Switch lighting between Studio, Foundry, Blueprint, and Contrast from the top-right dropdown.',
    ],
    proTip:
      'All four lighting presets use 100% local procedural Lightformers — zero external HDRI downloads required.',
    keycaps: ['Left Drag: Orbit', 'Scroll: Zoom', 'Right Drag: Pan'],
    liveHref: '/specimen/planetary-gearbox',
    liveLabel: 'Try on Planetary Gearbox',
    accentColor: '#f59e0b',
    dockPrompt: 'Drag to orbit the planetary gearbox, then click ISO / Front / Top or switch Lighting to Blueprint.',
  },
  {
    id: 'motion-engine',
    title: 'Control the Mechanical Motion Engine',
    shortTitle: 'Motion Engine',
    category: 'Kinematics',
    summary:
      'Every movement obeys real engineering constraints — Willis equations, slider-crank obliquity, Grashof closure, and involute ratios.',
    instructions: [
      'Press Spacebar (or click Play / Pause) in the bottom control deck to freeze or resume motion at any instant.',
      'Drag the Speed (RPM) slider to inspect low-speed meshing or high-speed inertial behavior.',
      'Click CW / CCW to reverse rotation on reversible transmissions, gears, and Archimedes screws.',
      'Scrub the cyan Phase slider (0°–360°) to step manually frame by frame through a full cycle.',
      'Toggle Vectors to visualize live 3D tangential forces, radial loads, and torque rings.',
    ],
    proTip:
      'On the 4-Stroke IC Engine, scrubbing the Phase slider steps cleanly through Intake, Compression, Power, and Exhaust.',
    keycaps: ['Space: Play / Pause', 'RPM Slider', 'Phase 0°–360°'],
    liveHref: '/specimen/four-stroke-ic-engine',
    liveLabel: 'Try on 4-Stroke Engine',
    accentColor: '#ef4444',
    dockPrompt: 'Press Space to pause, toggle Vectors, and scrub Phase to watch Intake → Compression → Power → Exhaust.',
  },
  {
    id: 'explode-section',
    title: 'Exploded Views & Cross-Section Cutaways',
    shortTitle: 'Explode & Cut',
    category: 'Inspection',
    summary:
      'Peer inside housings, cylinder sleeves, and bearing races without losing assembly context using smooth separation and live clipping planes.',
    instructions: [
      'Drag the Explode slider (0%–100%) in the bottom HUD to separate every sub-component along its engineering axis.',
      'Click Wire in the top toolbar to examine the mathematical mesh topology of procedural teeth and coils.',
      'Click X-Ray to turn outer housings translucent while keeping internal moving elements visible.',
      'Click Cutaway (Section) to slice the assembly with a live WebGL clipping plane along X, Y, or Z.',
    ],
    proTip:
      'Combine X-Ray or Cutaway mode with Explode 0% on the Deep-Groove Ball Bearing to inspect the curved raceways cradling every ball.',
    keycaps: ['Explode 0–100%', 'X-Ray', 'Section X / Y / Z'],
    liveHref: '/specimen/deep-groove-bearing',
    liveLabel: 'Try on Ball Bearing',
    accentColor: '#06b6d4',
    dockPrompt: 'Switch to Cutaway mode, select axis X or Y, and drag the clipping slider through the bearing rings.',
  },
  {
    id: 'parts-assembly',
    title: 'Inspect Parts & Virtual Assembly Workshop',
    shortTitle: 'Parts & Build',
    category: 'Assembly',
    summary:
      'Every mesh knows what it is, what material it uses, why it exists, and how it fits into the machine build sequence.',
    instructions: [
      'Click directly on any 3D component inside the viewport to highlight it in amber and display its details.',
      'Open the Parts tab in the right-hand inspector to browse the full Bill of Materials (BOM) hierarchy.',
      'Click the Eye icon next to any part to Isolate it and ghost every surrounding component.',
      'Step through the Sequence Step buttons (1, 2, 3...) to visualize bottom-up assembly order.',
      'Switch to the Build tab to launch the Virtual Assembly Workshop and snap components back together yourself!',
    ],
    proTip:
      'Completing a Virtual Assembly Workshop saves the badge directly into your personal collection under Discover → My Collections.',
    keycaps: ['Click Mesh: Select', 'Eye Icon: Isolate', 'Build Tab'],
    liveHref: '/specimen/planetary-gearbox',
    liveLabel: 'Launch Assembly Workshop',
    accentColor: '#10b981',
    dockPrompt: 'Click a gear in 3D, open the Parts tab to isolate it, then switch to Build to snap parts together.',
  },
  {
    id: 'digital-twin',
    title: 'Digital Twin Telemetry & Failure Lab',
    shortTitle: 'Digital Twin',
    category: 'Diagnostics',
    summary:
      'Test mechanisms under stress by tuning live load parameters and injecting realistic mechanical failure conditions.',
    instructions: [
      'Open the Twin tab in any specimen’s right-hand inspector.',
      'Tune Input Speed, Applied Load Torque (%), Contact Friction (μ), and Working Pressure (bar).',
      'Watch Shaft Power, Output Torque, Temperature, Efficiency, Peak Stress, and Safety Factor recalculate live.',
      'Trigger Wear, Overheat, Resonance, or Overload under the Failure-Condition Simulator to see both alert diagnostics and 3D visual effects.',
    ],
    proTip:
      'Overheat casts an emissive crimson thermal glow onto heat-sensitive components, while Resonance induces real-time harmonic jitter.',
    keycaps: ['Twin Tab', 'Load & Friction', 'Failure Modes'],
    liveHref: '/specimen/spur-gear-train',
    liveLabel: 'Test Spur Gear Twin',
    accentColor: '#f43f5e',
    dockPrompt: 'Open the Twin tab, push Load Torque past 140%, and click Overheat or Resonance to observe the 3D response.',
  },
  {
    id: 'engineering-lab',
    title: 'Experiment in the Engineering Lab',
    shortTitle: 'Engineering Lab',
    category: 'Simulation',
    summary:
      'Go beyond observation: edit real engineering dimensions and watch 3D mechanisms regenerate parametrically beside live SVG plots.',
    instructions: [
      'Visit /lab from the top navigation bar and choose one of 6 benches.',
      'Try Spur Gear Mesh to change tooth counts z₁ / z₂, module, and face width while monitoring Lewis bending stress.',
      'Explore Slider-Crank / Otto, Four-Bar Grashof coupler curves, Helical Spring Wahl stress, and Watt Governor equilibrium.',
      'Switch to A/B Compare to evaluate a Compact High-Speed gearset side-by-side against a Heavy-Duty Torque configuration.',
    ],
    proTip:
      'Notice the delta column in A/B Compare automatically highlights gains in emerald and trade-offs in amber.',
    keycaps: ['/lab', 'Live 3D Regeneration', 'A/B Compare'],
    liveHref: '/lab',
    liveLabel: 'Open Engineering Lab',
    accentColor: '#a78bfa',
    dockPrompt: 'Adjust Pinion Teeth (z₁) or Wheel Teeth (z₂) and watch the 3D gears and torque curve update live.',
  },
  {
    id: 'learn-and-graph',
    title: 'Learning Mode & Knowledge Graph',
    shortTitle: 'Learn & Graph',
    category: 'Discovery',
    summary:
      'Connect hands-on 3D visuals with theory using structured lessons, formula calculators, identification drills, and an interconnected graph.',
    instructions: [
      'In /learn, read concise lessons paired directly with linked 3D specimens and mark them complete.',
      'Open Formula Lab to test shaft power, Pascal hydraulic force, spring stiffness, and ISO 281 bearing L₁₀ life interactively.',
      'Challenge yourself in the Component ID drill and Core Engineering Assessment quiz to track mastery.',
      'Visit /discover to click nodes inside the interactive Mechanical Knowledge Graph and view how all 20 specimens connect.',
    ],
    proTip:
      'All completed lessons, high scores, favorites, and recently viewed specimens persist locally in your browser.',
    keycaps: ['/learn', '/discover', 'Local Progress'],
    liveHref: '/discover',
    liveLabel: 'Explore Knowledge Graph',
    accentColor: '#38bdf8',
    dockPrompt: 'Click any inner Engineering Principle node or outer Specimen node to highlight its full connection web.',
  },
  {
    id: 'shortcuts-export',
    title: 'Global Search, AI Engineer & 3D Export',
    shortTitle: 'Search & Export',
    category: 'Power Tools',
    summary:
      'Jump anywhere instantly, ask natural-language engineering questions, and export any assembly as interoperable .GLB, .GLTF, or JSON.',
    instructions: [
      'Press Ctrl + K (or Cmd + K on Mac) anywhere on the site to open the Global Command Palette.',
      'Click AI Engineer in the navbar to ask questions like "Show me how a planetary gearbox works" and jump straight to 3D.',
      'Inside any specimen page, click Export in the top-right 3D HUD to download binary .GLB, .GLTF, or an Engineering Datasheet (.JSON).',
      'Press ? anytime outside a text input to reopen this interactive guide.',
    ],
    proTip:
      'Exported .GLB files preserve mesh hierarchy and can be opened directly in Blender, Windows 3D Viewer, or AR/VR tools.',
    keycaps: ['Ctrl + K: Search', '?: Tutorial', '.GLB / .JSON Export'],
    liveHref: '/explore',
    liveLabel: 'Browse All 20 Specimens',
    accentColor: '#eab308',
    dockPrompt: 'Try pressing Ctrl + K to search "escapement" or click AI Engineer to ask about any mechanism.',
  },
];

export const KEYBOARD_SHORTCUTS: ShortcutEntry[] = [
  { keys: 'Space', action: 'Play / pause mechanism motion', context: '3D Viewer & Tutorial Sandbox' },
  { keys: 'Ctrl + K / ⌘ + K', action: 'Open global mechanical Command Palette', context: 'Anywhere' },
  { keys: '?', action: 'Open / toggle this interactive platform tutorial', context: 'Anywhere' },
  { keys: 'Esc', action: 'Close active modal, palette, or tutorial overlay', context: 'Dialogs & Overlays' },
  { keys: 'Left Drag', action: 'Orbit 360° around the specimen', context: '3D Canvas' },
  { keys: 'Scroll / Pinch', action: 'Zoom in and out smoothly', context: '3D Canvas' },
  { keys: 'Right Drag', action: 'Pan camera target across the scene', context: '3D Canvas' },
  { keys: 'Click Mesh', action: 'Select & inspect individual mechanical part', context: '3D Canvas' },
];

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'track-student',
    audience: 'Beginner / Student',
    title: 'Core Mechanical Foundations',
    description: 'Build intuition for torque, rolling friction, linkages, and energy conversion before diving into math.',
    color: '#10b981',
    steps: [
      { label: '1. Involute Spur Gear Pair', href: '/specimen/spur-gear-train' },
      { label: '2. Deep-Groove Ball Bearing', href: '/specimen/deep-groove-bearing' },
      { label: '3. Grashof Four-Bar Linkage', href: '/specimen/four-bar-linkage' },
      { label: '4. Take the Core Assessment Quiz', href: '/learn' },
    ],
  },
  {
    id: 'track-engineer',
    audience: 'Intermediate / Engineer',
    title: 'Powertrains, Kinematics & Digital Twins',
    description: 'Analyze coaxial Willis trains, 720° Otto combustion cycles, failure modes, and A/B gear trade-offs.',
    color: '#f59e0b',
    steps: [
      { label: '1. Epicyclic Planetary Gearbox', href: '/specimen/planetary-gearbox' },
      { label: '2. 4-Stroke IC Engine', href: '/specimen/four-stroke-ic-engine' },
      { label: '3. Parametric Engineering Lab', href: '/lab' },
      { label: '4. Strain-Wave Harmonic Drive', href: '/specimen/harmonic-drive' },
    ],
  },
  {
    id: 'track-educator',
    audience: 'Educator / Explorer',
    title: 'Demonstrations & Guided Discovery',
    description: 'Use Guided 3D Tours, cutaway section planes, and the Knowledge Graph for classroom explanation.',
    color: '#06b6d4',
    steps: [
      { label: '1. Watt Flyball Governor (Feedback)', href: '/specimen/watt-flyball-governor' },
      { label: '2. Swiss Lever Watch Escapement', href: '/specimen/swiss-escapement' },
      { label: '3. Helicopter Swashplate Assembly', href: '/specimen/aerospace-swashplate' },
      { label: '4. Mechanical Knowledge Graph', href: '/discover' },
    ],
  },
];
