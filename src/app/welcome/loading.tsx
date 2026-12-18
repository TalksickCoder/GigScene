import { Navbar } from "@/components/layout/navbar";
import { PageLoader } from "@/components/ui/page-loader";

export default function WelcomeLoading() {
  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />
      <PageLoader label="Opening welcome walkthrough..." />
    </div>
  );
}
