import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_SPECIMENS, getSpecimenBySlug } from '@/data/specimens';
import { SpecimenExplorerClient } from '@/components/viewer/SpecimenExplorerClient';

export function generateStaticParams() {
  return ALL_SPECIMENS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const specimen = getSpecimenBySlug(slug);
  if (!specimen) {
    return { title: 'Specimen Not Found — FORGEXIN' };
  }
  return {
    title: `${specimen.name} (${specimen.code}) — FORGEXIN 3D`,
    description: specimen.summary,
  };
}

export default async function SpecimenPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const specimen = getSpecimenBySlug(slug);
  if (!specimen) notFound();

  return <SpecimenExplorerClient specimen={specimen} />;
}
