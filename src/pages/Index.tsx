import { HeroSection } from "@/components/sections/HeroSection";
import { CRMSection } from "@/components/sections/CRMSection";
import { CostComparisonSection } from "@/components/sections/CostComparisonSection";
import { TimelineSection } from "@/components/sections/TimelineSection";
import { FinalCTASection } from "@/components/sections/FinalCTASection";
import { Footer } from "@/components/sections/Footer";

const Index = () => {
  return (
    <main className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <HeroSection />
      <CRMSection />
      <CostComparisonSection />
      <TimelineSection />
      <FinalCTASection />
      <Footer />
    </main>
  );
};

export default Index;
