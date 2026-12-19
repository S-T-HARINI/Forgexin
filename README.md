<div align="center">

# FORGEXIN

### The Interactive Universe of Mechanical Engineering

> **Every component should be explorable. Every mechanism should be understandable. Every movement should have an explanation.**

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.187-000000?style=flat-square&logo=three.js)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-3-6E9F18?style=flat-square&logo=vitest&logoColor=white)

**20 procedurally generated 3D mechanisms** • **9 engineering domains** • **Real mathematical kinematic solvers** • **Digital twin failure simulation** • **Interactive tutorial sandbox**

</div>

---

## Table of Contents

1. [Overview & Philosophy](#overview--philosophy)
2. [Key Features](#key-features)
3. [Interactive Tutorial System](#interactive-tutorial-system)
4. [Complete 20-Specimen Catalog](#complete-20-specimen-catalog)
5. [Mathematical & Physics Foundations](#mathematical--physics-foundations)
6. [Interactive 3D Controls & Shortcuts](#interactive-3d-controls--shortcuts)
7. [Project Architecture](#project-architecture)
8. [REST API Reference](#rest-api-reference)
9. [Getting Started](#getting-started)
10. [Quality Checks & Deployment](#quality-checks--deployment)
11. [Contributing](#contributing)
12. [License](#license)

---

## Overview & Philosophy

**FORGEXIN** transforms mechanical engineering concepts from static textbook diagrams into live, inspectable, three-dimensional interactive machines. Instead of shipping opaque downloaded `.glb` files or decorative animations, every involute gear tooth, internal ring gear, bevel cone, helical coil spring, plate cam contour, curved impeller vane, and twisted airfoil blade is synthesized **procedurally from engineering mathematics** using Three.js `BufferGeometry`.

Every movement is coupled to pure, unit-tested analytical kinematic solvers running in real time in the browser — from Willis epicyclic planetary gear ratios to exact 720° Otto-cycle slider-crank combustion kinematics.

---

## Key Features

- **Procedural 3D Engineering Viewport (`src/components/three/`)**
  - 360° orbit, smooth zoom, and pan with 5 orthographic/isometric camera presets + Reset.
  - 4 lighting environments (*Studio*, *Foundry*, *Blueprint*, *Contrast*) rendered with 100% local `<Lightformer>` softboxes — **zero external HDRI fetches**.
  - View modes: *Solid*, *Wireframe*, *X-Ray*, and live WebGL *Cross-Section Cutaway* clipping planes along X, Y, or Z.
  - Adaptive DPR scaling (`<AdaptiveDpr />`) for smooth cross-device performance.
- **Mechanical Motion Engine**
  - Play / pause (`Spacebar`), variable RPM control, CW / CCW reversal, 0°–360° manual phase-angle scrubbing, and toggleable 3D force/torque vectors.
- **Exploded View & Virtual Assembly Workshop**
  - Smooth interpolated assembly separation (`0%–100%`), bottom-up sequence stepper, click-to-select part inspection, component isolation (ghosting surrounding meshes), and an interactive click-to-assemble **Virtual Assembly Workshop** challenge.
- **Digital Twin Telemetry & Failure-Mode Simulator**
  - Adjust speed, load torque (`%`), contact friction (`μ`), and working pressure (`bar`) to compute real-time shaft power, torque, temperature, efficiency, peak stress, and safety factor.
  - Inject 5 modes: *Nominal*, *Surface Wear & Backlash*, *Thermal Overheating*, *Harmonic Resonance*, and *Torque Overload* with synchronized 3D thermal glow and resonance jitter.
- **Interactive Engineering Lab (`/lab`)**
  - 6 benches with live parametric 3D regeneration and SVG telemetry charts: *Spur Gear Mesh*, *Slider-Crank / Otto*, *Four-Bar Grashof Synthesis*, *Helical Spring*, *Watt Governor*, and side-by-side *A/B Configuration Comparison*.
- **Advanced Learning Mode (`/learn`)**
  - Structured lessons linked to live 3D specimens, interactive formula calculators, 3D component identification drills, graded mastery quiz, and engineering glossary.
- **Intelligent Discovery (`/discover`)**
  - Interactive SVG **Mechanical Knowledge Graph** mapping all 20 specimens to 6 core engineering principles, plus persisted favorites, completed assemblies, and visit history.
- **Global Search & AI Engineering Assistant**
  - `Ctrl+K` Command Palette searching across specimens, components, and principles.
  - Natural-language **AI Engineer** drawer answering mechanism questions and jumping directly to live 3D routes (e.g., *"Show me how a planetary gearbox works"*).
- **Interoperability & Export**
  - Client-side export of any live 3D specimen to binary `.GLB`, JSON `.GLTF`, or a verified engineering datasheet `.JSON`.

---

## Interactive Tutorial System

FORGEXIN includes a built-in onboarding and practice system accessible from **any page**:

- **Global 8-Chapter Walkthrough (`Guide` button in navbar or press `?`)**
  - Covers *3D Viewport Navigation*, *Motion Engine*, *Explode & Cutaways*, *Parts & Virtual Assembly*, *Digital Twin & Failure Lab*, *Engineering Lab*, *Learning Mode & Knowledge Graph*, and *Search / AI / Export*.
  - **Two Modes:** Full chaptered modal **or** compact **Docked Live Guide** floating in the bottom-right corner so you can follow instructions while manipulating live 3D assemblies.
  - Progress persists in `localStorage` via Zustand (`useUserStore`).
- **First-Visit Welcome Banner**
  - Dismissible bottom-left prompt introducing new visitors to the interactive walkthrough and 3D sandbox.
- **Dedicated Hands-On Sandbox (`/tutorial`)**
  - Embeds a live interactive **Epicyclic Planetary Gearbox** with a **5-task auto-detecting practice checklist** (select a part, explode past 35%, enable Cutaway/X-Ray, pause/scrub phase, toggle force vectors).
  - Includes **Recommended Learning Tracks** (*Student*, *Mechanical Engineer*, *Educator*) and a full Controls & Keyboard Shortcuts reference table.

---

## Complete 20-Specimen Catalog

| Code | Specimen | Domain | Motion | Governing Principle | Lab |
| --- | --- | --- | --- | --- | :---: |
| `FX-MC-001` | [Involute Spur Gear Pair](/specimen/spur-gear-train) | Mechanical Components | Rotational | Involute conjugate mesh, Lewis stress | ✅ |
| `FX-MC-002` | [Deep-Groove Ball Bearing](/specimen/deep-groove-bearing) | Mechanical Components | Rotational, Epicyclic | Hertzian contact, ISO 281 `L₁₀` life | — |
| `FX-MC-003` | [Plate Cam & Roller Follower](/specimen/plate-cam-follower) | Mechanical Components | Rotational, Reciprocating | SHM / cycloidal DRDR motion law | — |
| `FX-MC-004` | [Helical Coil Spring & Damper](/specimen/helical-coil-spring) | Mechanical Components | Reciprocating, Oscillating | Hooke’s Law, Wahl shear factor | ✅ |
| `FX-TR-001` | [Epicyclic Planetary Gearbox](/specimen/planetary-gearbox) | Transmission Systems | Rotational, Epicyclic | Willis epicyclic equation | — |
| `FX-TR-002` | [Automotive Bevel Differential](/specimen/bevel-differential) | Transmission Systems | Rotational, Epicyclic | Speed averaging (`ω_L + ω_R = 2ω_C`) | — |
| `FX-EN-001` | [4-Stroke IC Engine](/specimen/four-stroke-ic-engine) | Engines & Prime Movers | Rotational, Reciprocating | Exact slider-crank & 720° Otto cycle | ✅ |
| `FX-EN-002` | [Axial-Flow Gas Turbine Stage](/specimen/axial-gas-turbine) | Engines & Prime Movers | Rotational, Fluid-Coupled | Brayton cycle, Euler turbomachinery | — |
| `FX-IM-001` | [Centrifugal Volute Pump](/specimen/centrifugal-pump) | Industrial Machinery | Rotational, Fluid-Coupled | Affinity laws, Bernoulli diffusion | — |
| `FX-IM-002` | [CNC Ballscrew Linear Axis](/specimen/cnc-ballscrew-axis) | Industrial Machinery | Rotational, Linear | Rolling leadscrew kinematics | — |
| `FX-FL-001` | [Double-Acting Hydraulic Cylinder](/specimen/hydraulic-cylinder) | Fluid Power & Control | Linear, Fluid-Coupled | Pascal’s Law differential area | — |
| `FX-FL-002` | [Quarter-Turn Ball Valve](/specimen/industrial-ball-valve) | Fluid Power & Control | Oscillating, Fluid-Coupled | Orifice throttling (`C_v`) | — |
| `FX-RB-001` | [3-DOF Articulated Robot Arm](/specimen/articulated-robot-arm) | Robotics & Actuation | Rotational, Articulated | Serial forward kinematics | — |
| `FX-RB-002` | [Strain-Wave Harmonic Drive](/specimen/harmonic-drive) | Robotics & Actuation | Rotational, Epicyclic | Vernier flexspline deformation | — |
| `FX-ST-001` | [Grashof Four-Bar Linkage](/specimen/four-bar-linkage) | Structural Mechanisms | Rotational, Oscillating | Grashof criterion & coupler curves | ✅ |
| `FX-ST-002` | [Double-Wishbone Suspension](/specimen/double-wishbone-suspension) | Structural Mechanisms | Oscillating, Reciprocating | Negative camber gain & wheel rate | — |
| `FX-HT-001` | [Watt Centrifugal Flyball Governor](/specimen/watt-flyball-governor) | Historical Engineering | Rotational, Oscillating | Centrifugal feedback equilibrium | ✅ |
| `FX-HT-002` | [Archimedes Helical Screw Pump](/specimen/archimedes-screw) | Historical Engineering | Rotational, Fluid-Coupled | Positive helical pocket displacement | — |
| `FX-AD-001` | [Swiss Lever Watch Escapement](/specimen/swiss-escapement) | Advanced & Precision | Rotational, Oscillating | Isochronous detached impulse | — |
| `FX-AD-002` | [Helicopter Swashplate Assembly](/specimen/aerospace-swashplate) | Advanced & Precision | Rotational, Oscillating | Collective & cyclic rotor pitch | — |

---

## Mathematical & Physics Foundations

All kinematic solvers live in [`src/lib/kinematics/`](./src/lib/kinematics/) and are covered by Vitest unit tests:

| Solver Module | Core Equation |
| --- | --- |
| `gearKinematics.ts` | $i = z_2 / z_1$, $\quad a = m(z_1 + z_2)/2$, $\quad \sigma_b = W_t / (b \cdot m \cdot Y)$ |
| `planetaryKinematics.ts` | $(\omega_R - \omega_C) / (\omega_S - \omega_C) = -z_S / z_R$ |
| `sliderCrank.ts` | $x(\theta) = r(1 - \cos\theta) + l(1 - \sqrt{1 - \lambda^2 \sin^2\theta})$, $\quad \lambda = r/l$ |
| `fourBar.ts` | Grashof: $s + l \le p + q$ + closed-form loop closure |
| `camKinematics.ts` | SHM rise: $s(\theta) = \frac{h}{2}(1 - \cos(\pi \theta / \beta))$ and cycloidal S-V-A-J |
| `governorPhysics.ts` | $\cos\phi = g / (\omega^2 L)$ |
| `springFluidPhysics.ts` | $k = \frac{G d^4}{8 D^3 N_a}$, $\quad K_w = \frac{4C-1}{4C-4} + \frac{0.615}{C}$, $\quad F = P \cdot A$, $\quad L_{10} = (C/P)^3 \times 10^6$ |
| `digitalTwinEngine.ts` | Power, efficiency, temperature, peak stress, safety factor, and vibration perturbations |

---

## Interactive 3D Controls & Shortcuts

| Input / Shortcut | Action | Context |
| --- | --- | --- |
| `Left Drag` | Orbit 360° around mechanism | 3D Canvas |
| `Scroll / Pinch` | Smooth zoom in / out | 3D Canvas |
| `Right Drag` | Pan camera target | 3D Canvas |
| `Click Mesh` | Select & inspect individual sub-component | 3D Canvas |
| `Space` | Play / pause mechanism motion | 3D Viewer & Sandbox |
| `Ctrl + K` / `⌘ + K` | Open global Command Palette | Anywhere |
| `?` | Toggle interactive 8-chapter tutorial | Anywhere |
| `Esc` | Close active dialog, palette, or overlay | Modals & Drawers |

---

## Project Architecture

```text
Forgexin/
├── src/
│   ├── app/                      # Next.js App Router pages & REST APIs
│   │   ├── page.tsx              # Interactive 3D Hero showcase & taxonomy
│   │   ├── explore/              # Filterable 20-specimen catalogue
│   │   ├── specimen/[slug]/      # 20 SSG interactive 3D specimen workspaces
│   │   ├── lab/                  # Parametric Engineering Lab (6 benches)
│   │   ├── learn/                # Lessons, formulas, ID drill, quiz, glossary
│   │   ├── tutorial/             # Hands-on 3D tutorial sandbox & shortcuts
│   │   ├── discover/             # Knowledge Graph & personal collections
│   │   ├── about/                # Mission & architecture overview
│   │   └── api/                  # /specimens, /specimens/[slug], /simulate
│   ├── components/
│   │   ├── three/                # SpecimenCanvas, MechanicalPart, 20 models
│   │   ├── viewer/               # Toolbar, MotionDeck, Tree, Twin, Workshop, Export
│   │   ├── lab/                  # Gear, Engine, Four-Bar, Spring, Governor, A/B
│   │   ├── learn/                # FormulaExplorer, ID Challenge, Quiz
│   │   ├── tutorial/             # PlatformTutorialOverlay & TutorialSandboxClient
│   │   ├── discover/             # KnowledgeGraphView & CollectionsPanel
│   │   ├── ai/                   # Slide-over AI Engineering Assistant drawer
│   │   ├── catalog/              # SpecimenCard, ExploreFilters, ExploreClient
│   │   ├── home/                 # HeroShowcase, CategoryMatrix, FeaturedSections
│   │   ├── layout/               # Navbar, Footer, CommandPalette
│   │   └── ui/                   # LabPanel, TechBadge, TelemetryReadout, Charts
│   ├── data/                     # Categories, 20 specimen records, curriculum, tutorial
│   ├── lib/
│   │   ├── kinematics/           # Pure TS solvers + Vitest unit tests
│   │   ├── geometry/             # Procedural Three.js BufferGeometry & PBR materials
│   │   ├── discovery/            # Knowledge graph builder & traversal
│   │   ├── ai/                   # Natural-language assistant engine + tests
│   │   └── utils/                # Engineering math helpers & GLTF/JSON exporters
│   ├── store/                    # Zustand viewer state & persisted user progress
│   └── types/                    # Shared TypeScript interfaces
├── ARCHITECTURE.md               # Deep architectural breakdown
└── package.json
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for additional design notes.

---

## REST API Reference

### `GET /api/specimens`
Filter the mechanical specimen catalogue.
- **Query params:** `q`, `category`, `motion`, `difficulty`, `labOnly=true`
- **Example:** `GET /api/specimens?category=engines&labOnly=true`

### `GET /api/specimens/[slug]`
Returns the complete engineering record (components, equations, specs, guided tour steps, digital twin defaults) for a specimen.
- **Example:** `GET /api/specimens/planetary-gearbox`

### `POST /api/simulate`
Runs a server-side kinematic solver (`gear`, `planetary`, `slider-crank`, `spring`, or `governor`).

```bash
curl -X POST http://localhost:3000/api/simulate \
  -H "Content-Type: application/json" \
  -d '{
    "solver": "planetary",
    "params": {
      "zSun": 18,
      "zPlanet": 12,
      "zRing": 42,
      "planetCount": 3,
      "sunRpm": 1000,
      "inputTorqueNm": 50,
      "mode": "ring-fixed"
    }
  }'
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+ (tested on Node 26)
- **npm** 10+

### Installation & Local Server

```bash
# 1. Clone the repository
git clone https://github.com/S-T-HARINI/Forgexin.git
cd Forgexin

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser. Click **Tutorial** in the navbar (or press **`?`**) to launch the interactive walkthrough.

---

## Quality Checks & Deployment

```bash
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm test            # Vitest unit tests (kinematics, catalogue, tutorial, AI)
npm run build       # Production Next.js Turbopack build
npm start           # Serve production build locally
```

FORGEXIN compiles to a standard Next.js 16 build with zero external runtime asset dependencies and deploys directly to **Vercel**, **Netlify**, **Cloudflare**, or any Node.js container host.

---

## Contributing

Contributions of new procedural 3D mechanisms, kinematic solvers, lessons, or tutorial steps are welcome:

1. Fork the repo and create a feature branch (`git checkout -b feat/new-specimen`).
2. Add specimen data in `src/data/specimens/`, a matching procedural 3D component wrapped in `<MechanicalPart>` under `src/components/three/specimens/`, and register it in `SpecimenModelRegistry.tsx`.
3. Add or update unit tests in `__tests__/` and confirm `npm run typecheck && npm test && npm run build` pass.
4. Open a Pull Request describing the mechanism and governing equations.

---

## License

Built for engineering education, exploration, and interactive simulation. See repository metadata for licensing details.

---

<div align="center">

**FORGEXIN — Where Engineering Comes to Life.**

</div>
