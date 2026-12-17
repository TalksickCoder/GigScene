"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { TripWorkspace } from "@/components/planner/trip-workspace";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { storageProvider } from "@/services/storage/localStorageProvider";
import type { Trip } from "@/types/trip";

export function TripDetailClient({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const tripId = decodeURIComponent(id);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedJustNow, setSavedJustNow] = useState(false);

  useEffect(() => {
    let active = true;
    storageProvider.getTrip(tripId).then((found) => {
      if (!active) return;
      setTrip(found);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [tripId]);

  const handleUpdateTrip = async (updated: Trip) => {
    const saved = await storageProvider.saveTrip(updated);
    setTrip(saved);
    setSavedJustNow(true);
    window.setTimeout(() => setSavedJustNow(false), 1800);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="h-44 animate-pulse rounded-[20px] border border-[#26262C] bg-[#151519]" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <Card className="flex flex-col items-center gap-4 p-8 text-center">
          <h1 className="font-display text-2xl font-bold">Trip not found</h1>
          <p className="text-sm text-[#9A9AA3]">
            This trip may have been deleted from your browser storage.
          </p>
          <Link href="/trips">
            <Button>
              <ArrowLeft className="h-4 w-4" />
              Back to Saved Trips
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <TripWorkspace
      trip={trip}
      onUpdateTrip={handleUpdateTrip}
      savedJustNow={savedJustNow}
    />
  );
}
