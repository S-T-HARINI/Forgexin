import type { Metadata } from 'next';
import { DiscoverClient } from '@/components/discover/DiscoverClient';

export const metadata: Metadata = {
  title: 'Discover & Knowledge Graph — FORGEXIN',
  description:
    'Navigate interconnected mechanical specimens, engineering principles, favorites, and recently explored history.',
};

export default function DiscoverPage() {
  return <DiscoverClient />;
}
