import { NextResponse } from 'next/server';
import {
  solveSpurGearMesh,
  solvePlanetaryGear,
  solveSliderCrank,
  solveHelicalSpring,
  solveWattGovernor,
} from '@/lib/kinematics';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { solver, params } = body ?? {};

    switch (solver) {
      case 'gear':
        return NextResponse.json({ solver, result: solveSpurGearMesh(params) });
      case 'planetary':
        return NextResponse.json({ solver, result: solvePlanetaryGear(params) });
      case 'slider-crank':
        return NextResponse.json({ solver, result: solveSliderCrank(params) });
      case 'spring':
        return NextResponse.json({ solver, result: solveHelicalSpring(params) });
      case 'governor':
        return NextResponse.json({ solver, result: solveWattGovernor(params) });
      default:
        return NextResponse.json(
          { error: 'Unknown solver. Use gear, planetary, slider-crank, spring, or governor.' },
          { status: 400 }
        );
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid simulation payload' },
      { status: 400 }
    );
  }
}
