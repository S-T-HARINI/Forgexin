# FORGEXIN

## The Interactive Universe of Mechanical Engineering

> **Every component should be explorable. Every mechanism should be understandable. Every movement should have an explanation.**

FORGEXIN is a full-stack interactive 3D mechanical engineering platform featuring **20 procedurally generated 3D mechanisms** across all **9 core engineering domains**, driven by real mathematical kinematic solvers, exploded assembly systems, a Virtual Assembly Workshop, Digital Twin telemetry with failure-mode simulation, a parametric Engineering Lab, a Knowledge Graph, and an AI Engineering Assistant.

---

## Core Capabilities

- **20 Procedural Interactive 3D Specimens (9 Domains)**
  - **Mechanical Components:** Involute Spur Gear Pair, Deep-Groove Ball Bearing, Plate Cam & Roller Follower, Helical Coil Spring & Damper
  - **Transmission Systems:** Epicyclic Planetary Gearbox, Automotive Bevel Differential
  - **Engines & Prime Movers:** 4-Stroke IC Engine, Axial-Flow Gas Turbine Stage
  - **Industrial Machinery:** Centrifugal Volute Pump, CNC Ballscrew Linear Axis
  - **Fluid Power & Control:** Double-Acting Hydraulic Cylinder, Quarter-Turn Ball Valve
  - **Robotics & Actuation:** 3-DOF Articulated Robot Arm, Strain-Wave Harmonic Drive
  - **Structural Mechanisms:** Grashof Four-Bar Linkage, Double-Wishbone Suspension
  - **Historical Engineering:** Watt Centrifugal Flyball Governor, Archimedes Helical Screw Pump
  - **Advanced & Precision Systems:** Swiss Lever Watch Escapement, Helicopter Swashplate Assembly
- **Advanced 3D Viewport:** 360° orbit/zoom/pan, 5 camera presets + reset, 4 procedural studio lighting presets (zero external HDRI fetches), Solid / Wireframe / X-Ray / live Cross-Section clipping plane modes, component isolation, and smooth exploded views.
- **Mechanical Motion Engine:** Play/pause, RPM control, reversible direction, 0°–360° manual phase angle scrubber, and toggleable 3D force/torque vector arrows.
- **Virtual Assembly Workshop:** Click-to-assemble step-by-step challenge directly inside exploded 3D views.
- **Digital Twin & Failure-Mode Lab:** Tune load torque, contact friction, and working pressure; simulate *Nominal*, *Wear*, *Overheat*, *Resonance*, and *Overload* with real-time stress, temperature, safety factor, and visual mesh responses.
- **Interactive Engineering Lab (`/lab`):** Live parametric 3D regeneration for Spur Gears, Slider-Crank/Otto Cycle, Four-Bar Grashof Synthesis, Helical Springs, Watt Governors, plus side-by-side Config A vs Config B comparison.
- **Advanced Learning Mode (`/learn`):** Guided lessons, live interactive formula calculators, 3D component identification challenges, graded mastery quiz, and glossary.
- **Intelligent Discovery (`/discover`):** Interactive Mechanical Knowledge Graph SVG explorer, global `Ctrl+K` Command Palette, natural-language AI Engineering Assistant, personal favorites, and visit history.
- **3D & Datasheet Interoperability:** Client-side binary `.glb`, JSON `.gltf`, and structured engineering `.json` datasheet exports.
- **REST API Endpoints:** `/api/specimens`, `/api/specimens/[slug]`, and `/api/simulate`.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **3D Engine:** Three.js, React Three Fiber, Drei, procedural `BufferGeometry` & `<Lightformer>` studio reflections
- **State:** Zustand (with persistent `localStorage` user collections)
- **Testing:** Vitest
- **Export:** Three.js `GLTFExporter`

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quality Checks

```bash
npm run typecheck   # TypeScript strict check
npm test            # Vitest unit tests (kinematics, catalogue integrity, AI assistant)
npm run build       # Production Next.js build
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed mathematical and 3D architecture notes.

---

**FORGEXIN — Where Engineering Comes to Life.**
