import { Suspense } from "react";
import { TripDetailClient } from "@/components/journey/trip-detail-client";
import { Navbar } from "@/components/layout/navbar";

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
          fallback={
            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
              <div className="h-44 animate-pulse rounded-[20px] border border-[#26262C] bg-[#151519]" />
            </div>
          }
        >
          <TripDetailClient params={params} />
        </Suspense>
      </main>
    </div>
  );
}
