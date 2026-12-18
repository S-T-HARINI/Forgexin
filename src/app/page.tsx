import { HeroShowcase } from '@/components/home/HeroShowcase';
import { CategoryMatrix } from '@/components/home/CategoryMatrix';
import { FeaturedSections } from '@/components/home/FeaturedSections';

export default function HomePage() {
  return (
    <div>
      <HeroShowcase />
      <CategoryMatrix />
      <FeaturedSections />
    </div>
  );
}
