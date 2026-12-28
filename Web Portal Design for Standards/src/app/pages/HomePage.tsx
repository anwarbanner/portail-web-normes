import HeroSection from '../components/HeroSection';
import CategoriesSection from '../components/CategoriesSection';
import RecentStandards from '../components/RecentStandards';
import StatisticsSection from '../components/StatisticsSection';
import QuickAccessSection from '../components/QuickAccessSection';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <RecentStandards />
      <StatisticsSection />
      <QuickAccessSection />
    </>
  );
}
