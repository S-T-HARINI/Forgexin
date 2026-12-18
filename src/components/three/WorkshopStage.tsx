'use client';

import { ContactShadows, Grid } from '@react-three/drei';

export function WorkshopStage({ y = -2.25, showGrid = true }: { y?: number; showGrid?: boolean }) {
  return (
    <group position={[0, y, 0]}>
      {showGrid && (
        <Grid
          args={[28, 28]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#1c2536"
          sectionSize={2.5}
          sectionThickness={1}
          sectionColor="#2d3c56"
          fadeDistance={18}
          fadeStrength={1.6}
          infiniteGrid
        />
      )}
      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.48}
        scale={16}
        blur={2.4}
        far={7}
        color="#020408"
      />
    </group>
  );
}
