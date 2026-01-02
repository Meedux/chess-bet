import { HeroSection, GameModesSection, HowItWorksSection } from "@/components/landing";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950">
      <HeroSection />
      <GameModesSection />
      <HowItWorksSection />
    </main>
  );
}
