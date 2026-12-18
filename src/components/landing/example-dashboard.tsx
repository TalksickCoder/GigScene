"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { AnimatedCurrency } from "@/components/motion/animated-number";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SAMPLE_TRIPS } from "@/data/presets";
import { calculateTripSummary, formatCurrency } from "@/engine";
import { storageProvider } from "@/services/storage/localStorageProvider";
import type { RouteAlternative, Trip } from "@/types/trip";

const ROUTE_STYLES: { value: RouteAlternative; label: string }[] = [
  { value: "cheapest", label: "Cheapest" },
  { value: "balanced", label: "Balanced" },
  { value: "convenient", label: "Most Convenient" },
];

/** Clean, uncluttered interactive sample budget preview on the Landing Page. */
export function ExampleDashboard() {
  const router = useRouter();
  const [selectedSampleId, setSelectedSampleId] = useState<string>(
    SAMPLE_TRIPS[0].id
  );
  const [routeStyle, setRouteStyle] = useState<RouteAlternative>("balanced");

  const baseTrip = useMemo(
    () =>
      SAMPLE_TRIPS.find((t) => t.id === selectedSampleId) ?? SAMPLE_TRIPS[0],
    [selectedSampleId]
  );

  const activeTrip: Trip = useMemo(
    () => ({
      ...baseTrip,
      activeOutboundAlternative: routeStyle,
      activeReturnAlternative: routeStyle,
    }),
    [baseTrip, routeStyle]
  );

  const summary = useMemo(
    () => calculateTripSummary(activeTrip, "2026-12-17"),
    [activeTrip]
  );

  const isOver = summary.budgetAnalysis.status === "over_budget";
  const isNear = summary.budgetAnalysis.status === "near_limit";
  const meterPct = Math.min(100, summary.budgetAnalysis.percentUsed);

  const handleOpenInPlanner = async () => {
    await storageProvider.saveTrip(activeTrip);
    router.push(`/trips/${encodeURIComponent(activeTrip.id)}`);
  };

  return (
    <section
      id="example-dashboard"
      className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.14 }}
      >
        <Card>
          <CardHeader className="gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="mb-1.5 flex items-center gap-2">
                  <Badge variant="neutral">Sample Estimate</Badge>
                  <Badge variant={isOver || isNear ? "coral" : "lime"}>
                    {summary.budgetAnalysis.label}
                  </Badge>
                </div>
                <CardTitle className="text-xl sm:text-2xl">
                  {activeTrip.name}
                </CardTitle>
                <CardDescription>
                  {activeTrip.startLocation} → {activeTrip.venueName} ·{" "}
                  {activeTrip.participantCount}{" "}
                  {activeTrip.participantCount === 1 ? "person" : "people"}
                </CardDescription>
              </div>

              <div className="flex flex-wrap gap-2">
                {SAMPLE_TRIPS.map((trip, i) => (
                  <Button
                    key={trip.id}
                    size="sm"
                    variant={
                      trip.id === selectedSampleId ? "primary" : "secondary"
                    }
                    onClick={() => {
                      setSelectedSampleId(trip.id);
                      setRouteStyle(trip.activeOutboundAlternative);
                    }}
                  >
                    {i === 0 ? "Mumbai Concert" : "College Fest"}
                  </Button>
                ))}
              </div>
            </div>

            {/* Single Clean Route Style Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs text-[#9A9AA3]">Route:</span>
                {ROUTE_STYLES.map((style) => (
                  <Button
                    key={style.value}
                    size="sm"
                    variant={
                      routeStyle === style.value ? "primary" : "secondary"
                    }
                    onClick={() => setRouteStyle(style.value)}
                  >
                    {style.label}
                  </Button>
                ))}
              </div>

              <Button
                size="sm"
                variant="ghost"
                onClick={handleOpenInPlanner}
              >
                Open in Full Planner
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-5">
            {/* Hero Total + Range */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#0B0B0D]/80 p-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs text-[#9A9AA3]">
                  Expected Door-to-Door Total (Estimate)
                </p>
                <AnimatedCurrency
                  value={summary.expectedTotal}
                  currency={activeTrip.currency}
                  className={`font-display tabular-nums mt-1 block text-4xl font-bold tracking-tight ${
                    isOver ? "text-[#FF6B5E]" : "text-[#C6FF3D]"
                  }`}
                />
                <p className="mt-1 text-xs text-[#9A9AA3]">
                  Range: {formatCurrency(summary.minimumTotal)} min –{" "}
                  {formatCurrency(summary.maximumTotal)} max
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs text-[#9A9AA3]">Target Budget</p>
                <p className="font-display tabular-nums text-xl font-semibold">
                  {formatCurrency(activeTrip.budgetLimit)}
                </p>
                <p className="mt-0.5 text-xs text-[#9A9AA3]">
                  Save {formatCurrency(summary.weeklySavings.weeklyTarget)}/wk
                </p>
              </div>
            </div>

            {/* Budget Meter */}
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#26262C]">
              <motion.div
                initial={false}
                animate={{ width: `${meterPct}%` }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={`h-full rounded-full ${
                  isOver || isNear ? "bg-[#FF6B5E]" : "bg-[#C6FF3D]"
                }`}
              />
            </div>

            {/* 4 Clean Summary Tiles */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/[0.06] bg-[#0B0B0D]/60 p-3.5">
                <p className="text-[11px] text-[#9A9AA3]">Outbound</p>
                <p className="font-display tabular-nums mt-0.5 text-base font-semibold">
                  {formatCurrency(summary.outboundTransport)}
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.06] bg-[#0B0B0D]/60 p-3.5">
                <p className="text-[11px] text-[#9A9AA3]">Return</p>
                <p className="font-display tabular-nums mt-0.5 text-base font-semibold">
                  {formatCurrency(summary.returnTransport)}
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.06] bg-[#0B0B0D]/60 p-3.5">
                <p className="text-[11px] text-[#9A9AA3]">Ticket</p>
                <p className="font-display tabular-nums mt-0.5 text-base font-semibold">
                  {formatCurrency(summary.ticketTotal)}
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.06] bg-[#0B0B0D]/60 p-3.5">
                <p className="text-[11px] text-[#9A9AA3]">Food &amp; Buffers</p>
                <p className="font-display tabular-nums mt-0.5 text-base font-semibold">
                  {formatCurrency(
                    summary.foodTotal +
                      summary.miscTotal +
                      summary.impulseBuffer +
                      summary.emergencyReserve
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
