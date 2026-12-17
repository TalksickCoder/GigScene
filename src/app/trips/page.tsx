"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Calendar,
  MapPin,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EXPERIENCE_LABELS } from "@/data/presets";
import { calculateTripSummary, formatCurrency } from "@/engine";
import { storageProvider } from "@/services/storage/localStorageProvider";
import type { Trip } from "@/types/trip";

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    storageProvider.listTrips().then((list) => {
      if (!active) return;
      setTrips(list);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id: string) => {
    await storageProvider.deleteTrip(id);
    const updated = await storageProvider.listTrips();
    setTrips(updated);
  };

  const handleRestoreSamples = async () => {
    const updated = await storageProvider.restoreSampleTrips();
    setTrips(updated);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Badge variant="lime" className="w-fit">
              <Sparkles className="h-3.5 w-3.5" />
              Saved in Browser Storage
            </Badge>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Your Planned Experiences
            </h1>
            <p className="text-sm text-[#9A9AA3]">
              Open any trip to plan your outbound & return legs, compare routes,
              and track expenses.
            </p>
          </div>

          <Link href="/plan">
            <Button size="lg">
              <Plus className="h-4 w-4" />
              New Trip
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-[20px] border border-[#26262C] bg-[#151519]"
              />
            ))}
          </div>
        ) : trips.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center gap-4">
              <CardTitle className="text-xl">No saved trips yet</CardTitle>
              <CardDescription>
                Start a fresh experience plan from scratch or load the sample
                trips to explore how GigScene works.
              </CardDescription>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link href="/plan">
                  <Button>
                    <Plus className="h-4 w-4" />
                    Create New Trip
                  </Button>
                </Link>
                <Button variant="secondary" onClick={handleRestoreSamples}>
                  <RotateCcw className="h-4 w-4" />
                  Load Sample Trips
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {trips.map((trip) => {
              const summary = calculateTripSummary(trip);
              const isOver = summary.budgetAnalysis.status === "over_budget";
              const tripHref = `/trips/${encodeURIComponent(trip.id)}`;

              return (
                <Card
                  key={trip.id}
                  className="flex flex-col justify-between transition-colors hover:border-[#3A3A44]"
                >
                  <Link href={tripHref} className="block flex-1">
                    <CardHeader className="gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="neutral">
                            {EXPERIENCE_LABELS[trip.experienceType]}
                          </Badge>
                          {trip.isSample && (
                            <Badge variant="neutral">Sample Estimate</Badge>
                          )}
                        </div>
                        <Badge variant={isOver ? "coral" : "lime"}>
                          {summary.budgetAnalysis.label}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl">{trip.name}</CardTitle>
                      <CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#C6FF3D]" />
                          {trip.startLocation} → {trip.venueName}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#C6FF3D]" />
                          {trip.tripDate}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#C6FF3D]" />
                          {trip.participantCount}
                        </span>
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="pt-0">
                      <div className="flex items-end justify-between rounded-2xl border border-[#26262C] bg-[#0B0B0D] p-4">
                        <div>
                          <p className="text-[11px] text-[#9A9AA3]">
                            Expected Total ({trip.segments.length} legs)
                          </p>
                          <p
                            className={`font-display tabular-nums text-2xl font-bold ${
                              isOver ? "text-[#FF6B5E]" : "text-[#C6FF3D]"
                            }`}
                          >
                            {formatCurrency(
                              summary.expectedTotal,
                              trip.currency
                            )}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-[#9A9AA3]">Budget</p>
                          <p className="font-display tabular-nums text-sm font-semibold">
                            {formatCurrency(trip.budgetLimit, trip.currency)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Link>

                  <div className="flex items-center justify-between gap-2 border-t border-[#26262C] px-6 py-3.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(trip.id)}
                      aria-label={`Delete ${trip.name}`}
                    >
                      <Trash2 className="h-4 w-4 text-[#FF6B5E]" />
                      Delete
                    </Button>

                    <Link href={tripHref}>
                      <Button size="sm" variant="primary">
                        Open Planner
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
