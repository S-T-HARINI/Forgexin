import type { Metadata } from 'next';
import { TutorialSandboxClient } from '@/components/tutorial/TutorialSandboxClient';

export const metadata: Metadata = {
  title: 'Interactive Tutorial — FORGEXIN',
  description:
    'Master 3D camera controls, exploded cutaways, digital twin simulations, and keyboard shortcuts in the live FORGEXIN interactive tutorial sandbox.',
};

export default function TutorialPage() {
  return <TutorialSandboxClient />;
}
