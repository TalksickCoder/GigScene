import { Navbar } from "@/components/layout/navbar";
import { TripSetupWizard } from "@/components/planner/trip-setup-wizard";

export default function PlanPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />
      <main>
        <TripSetupWizard />
      </main>
    </div>
  );
}
