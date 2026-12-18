import { Suspense } from "react";
import { TripDetailClient } from "@/components/journey/trip-detail-client";
import { Navbar } from "@/components/layout/navbar";
import { PageLoader } from "@/components/ui/page-loader";

export default function TripDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />
      <main>
        <Suspense
          fallback={<PageLoader label="Loading your door-to-door planner..." />}
        >
          <TripDetailClient params={params} />
        </Suspense>
      </main>
    </div>
  );
}
