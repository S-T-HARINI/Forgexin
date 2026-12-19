import { NextResponse } from 'next/server';
import { getSpecimenBySlug } from '@/data/specimens';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const specimen = getSpecimenBySlug(slug);
  if (!specimen) {
    return NextResponse.json({ error: 'Specimen not found' }, { status: 404 });
  }
  return NextResponse.json({ platform: 'FORGEXIN', specimen });
}
