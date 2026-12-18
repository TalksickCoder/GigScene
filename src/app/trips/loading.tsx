import { Navbar } from "@/components/layout/navbar";
import { PageLoader } from "@/components/ui/page-loader";

export default function TripsLoading() {
  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />
      <PageLoader label="Loading your saved trips..." />
    </div>
  );
}
