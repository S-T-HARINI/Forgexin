'use client';

import { SpurGearPairModel } from './SpurGearPairModel';
import { BallBearingModel } from './BallBearingModel';
import { PlateCamModel } from './PlateCamModel';
import { HelicalSpringModel } from './HelicalSpringModel';
import { PlanetaryGearboxModel } from './PlanetaryGearboxModel';
import { BevelDifferentialModel } from './BevelDifferentialModel';
import { FourStrokeEngineModel } from './FourStrokeEngineModel';
import { AxialTurbineModel } from './AxialTurbineModel';
import { CentrifugalPumpModel } from './CentrifugalPumpModel';
import { CncBallscrewModel } from './CncBallscrewModel';
import { HydraulicCylinderModel } from './HydraulicCylinderModel';
import { BallValveModel } from './BallValveModel';
import { RobotArmModel } from './RobotArmModel';
import { HarmonicDriveModel } from './HarmonicDriveModel';
import { FourBarLinkageModel } from './FourBarLinkageModel';
import { DoubleWishboneModel } from './DoubleWishboneModel';
import { WattGovernorModel } from './WattGovernorModel';
import { ArchimedesScrewModel } from './ArchimedesScrewModel';
import { SwissEscapementModel } from './SwissEscapementModel';
import { AerospaceSwashplateModel } from './AerospaceSwashplateModel';

export function SpecimenModelRegistry({
  slug,
  interactive = true,
  rpmOverride,
}: {
  slug: string;
  interactive?: boolean;
  rpmOverride?: number;
}) {
  switch (slug) {
    case 'spur-gear-train':
      return <SpurGearPairModel interactive={interactive} rpmOverride={rpmOverride} />;
    case 'deep-groove-bearing':
      return <BallBearingModel interactive={interactive} />;
    case 'plate-cam-follower':
      return <PlateCamModel interactive={interactive} />;
    case 'helical-coil-spring':
      return <HelicalSpringModel interactive={interactive} />;
    case 'planetary-gearbox':
      return <PlanetaryGearboxModel interactive={interactive} rpmOverride={rpmOverride} />;
    case 'bevel-differential':
      return <BevelDifferentialModel interactive={interactive} />;
    case 'four-stroke-ic-engine':
      return <FourStrokeEngineModel interactive={interactive} rpmOverride={rpmOverride} />;
    case 'axial-gas-turbine':
      return <AxialTurbineModel interactive={interactive} />;
    case 'centrifugal-pump':
      return <CentrifugalPumpModel interactive={interactive} />;
    case 'cnc-ballscrew-axis':
      return <CncBallscrewModel interactive={interactive} />;
    case 'hydraulic-cylinder':
      return <HydraulicCylinderModel interactive={interactive} />;
    case 'industrial-ball-valve':
      return <BallValveModel interactive={interactive} />;
    case 'articulated-robot-arm':
      return <RobotArmModel interactive={interactive} />;
    case 'harmonic-drive':
      return <HarmonicDriveModel interactive={interactive} />;
    case 'four-bar-linkage':
      return <FourBarLinkageModel interactive={interactive} rpmOverride={rpmOverride} />;
    case 'double-wishbone-suspension':
      return <DoubleWishboneModel interactive={interactive} />;
    case 'watt-flyball-governor':
      return <WattGovernorModel interactive={interactive} rpmOverride={rpmOverride} />;
    case 'archimedes-screw':
      return <ArchimedesScrewModel interactive={interactive} />;
    case 'swiss-escapement':
      return <SwissEscapementModel interactive={interactive} rpmOverride={rpmOverride} />;
    case 'aerospace-swashplate':
      return <AerospaceSwashplateModel interactive={interactive} />;
    default:
      return <PlanetaryGearboxModel interactive={interactive} />;
  }
}
