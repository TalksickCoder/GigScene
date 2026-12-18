import { Navbar } from "@/components/layout/navbar";
import { WelcomeFlow } from "@/components/onboarding/welcome-flow";

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />
      <main>
        <WelcomeFlow />
      </main>
    </div>
  );
}
