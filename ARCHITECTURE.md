# FORGEXIN Architecture

This document summarizes the engineering architecture of **FORGEXIN: The Interactive Universe of Mechanical Engineering**.

## High-Level Layers

1. **Mathematical Kinematics & Physics Layer (`src/lib/kinematics/`)**
   - Pure, unit-tested TypeScript solvers driving every 3D mechanism and lab plot:
     - `gearKinematics.ts`: Involute external spur gear mesh, Lewis bending stress, contact ratio.
     - `planetaryKinematics.ts`: Willis epicyclic planetary gear train solver with assembly validation.
     - `sliderCrank.ts`: Exact slider-crank kinematics + 720° 4-stroke Otto cycle cylinder pressure model.
     - `fourBar.ts`: Closed-form Grashof classifier, loop closure solver, and algebraic coupler curve trace.
     - `camKinematics.ts`: SHM & cycloidal Dwell-Rise-Dwell-Return radial plate cam motion laws.
     - `governorPhysics.ts`: Watt centrifugal flyball equilibrium solver (`cos(φ) = g / ω²L`).
     - `springFluidPhysics.ts`: Helical spring Wahl stress, hydraulic Pascal differential actuator, bearing L₁₀ life.
     - `digitalTwinEngine.ts`: Real-time operating condition telemetry and 5 failure-mode injectors.

2. **Procedural 3D Geometry & Materials Layer (`src/lib/geometry/`)**
   - `involuteGear.ts`, `bevelAndRingGear.ts`, `helicalSpring.ts`, `camAndBlade.ts`, `structuralParts.ts` generate CAD-style `THREE.BufferGeometry` directly from engineering dimensions (zero static external `.glb` downloads).
   - `materials.ts` provides 15 physically calibrated PBR material presets supporting live WebGL clipping planes, transparency, and wireframe overrides.

3. **Universal Interactive 3D Component System (`src/components/three/`)**
   - `SpecimenCanvas.tsx`: Client-only R3F `<Canvas>` host with shared `THREE.Plane` clipping context, ACES Filmic tone mapping, and procedural `<Environment>` (`<Lightformer>` softboxes — zero external HDRI fetches).
   - `MechanicalPart.tsx`: Every sub-component in all 20 mechanisms wraps inside `<MechanicalPart>`, inheriting exploded-view lerping, click-to-select, hover highlight, isolation ghosting, cross-sectional clipping, assembly stepper visibility, Virtual Assembly Workshop snap-in, and thermal/resonance failure effects.

4. **Specimen Knowledge Catalogue & Discovery (`src/data/`, `src/lib/discovery/`)**
   - 20 structured specimens across all 9 mechanical engineering domains, complete with component BOM hierarchies, verified specs, governing equations, guided 3D tours, historical context, and digital twin defaults.
   - `knowledgeGraph.ts` maps specimens and core engineering principles into an interactive SVG network.

5. **Interactive Applications & REST APIs (`src/app/`)**
   - `/` — Interactive Hero 3D showcase, 9-domain taxonomy, featured assemblies.
   - `/explore` — Filterable catalogue with grid/list views, bookmarks, and history.
   - `/specimen/[slug]` — Full 3D explorer, Motion Engine HUD, Assembly Tree, Virtual Assembly Workshop, Digital Twin + Failure Lab, Guided Tour, and GLB/GLTF/JSON export.
   - `/lab` — Parametric 3D benches for gears, slider-crank/Otto, four-bar Grashof, springs, governors, and A/B comparison mode.
   - `/learn` — Structured lessons, live formula calculators, component ID challenge, quiz, and glossary.
   - `/discover` — Interactive Mechanical Knowledge Graph and personal collections.
   - `/api/specimens`, `/api/specimens/[slug]`, `/api/simulate` — Server-side JSON endpoints.
