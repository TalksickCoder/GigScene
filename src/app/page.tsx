import { ExampleDashboard } from "@/components/landing/example-dashboard";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works";
import { Navbar } from "@/components/layout/navbar";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />
      <main>
        <HeroSection />
        <ExampleDashboard />
        <HowItWorksSection />
      </main>
      <footer className="border-t border-[#26262C] py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#9A9AA3] sm:flex-row sm:px-6">
          <span className="font-display font-semibold text-[#F4F4EF]">
            GigScene — Go out. Know your cost.
          </span>
          <span>
            Sample values shown are approximate estimates, not live prices.
          </span>
        </div>
      </footer>
    </div>
  );
}
