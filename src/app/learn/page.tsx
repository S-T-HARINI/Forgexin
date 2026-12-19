import type { Metadata } from 'next';
import { LearnHubClient } from '@/components/learn/LearnHubClient';

export const metadata: Metadata = {
  title: 'Learning Mode — FORGEXIN',
  description:
    'Interactive mechanical engineering lessons, live formula calculators, component identification challenges, and mastery quizzes.',
};

export default function LearnPage() {
  return <LearnHubClient />;
}
