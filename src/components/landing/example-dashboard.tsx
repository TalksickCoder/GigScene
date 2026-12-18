"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Info,
  ShieldAlert,
  Ticket,
  TrainFront,
  Users,
  Utensils,
} from "lucide-react";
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
import {
  calculateTripSummary,
  formatCurrency,
  getActiveSegments,
  sumTransportByAlternative,
} from "@/engine";
import { storageProvider } from "@/services/storage/localStorageProvider";
import type { RouteAlternative, Trip } from "@/types/trip";

const ROUTE_ALTERNATIVES: { value: RouteAlternative; label: string }[] = [
  { value: "cheapest", label: "Cheapest" },
  { value: "balanced", label: "Balanced" },
  { value: "convenient", label: "Most Convenient" },
];

/** Interactive example budget dashboard on the Landing Page. */
export function ExampleDashboard() {
  const router = useRouter();
  const [selectedSampleId, setSelectedSampleId] = useState<string>(
    SAMPLE_TRIPS[0].id
  );
  const [outboundAlt, setOutboundAlt] = useState<RouteAlternative>("balanced");
  const [returnAlt, setReturnAlt] = useState<RouteAlternative>("balanced");
  const [ticketPaid, setTicketPaid] = useState<boolean>(false);
  const [budgetOverride, setBudgetOverride] = useState<number>(
    SAMPLE_TRIPS[0].budgetLimit
  );
  const [participantOverride, setParticipantOverride] = useState<number>(
    SAMPLE_TRIPS[0].participantCount
  );

  const baseTrip = useMemo(
    () =>
      SAMPLE_TRIPS.find((t) => t.id === selectedSampleId) ?? SAMPLE_TRIPS[0],
    [selectedSampleId]
  );

  const handleSelectSample = (trip: Trip) => {
    setSelectedSampleId(trip.id);
    setOutboundAlt(trip.activeOutboundAlternative);
    setReturnAlt(trip.activeReturnAlternative);
    const hasPaidTicket = trip.expenses.some(
      (e) => e.category === "ticket" && e.alreadyPaid
    );
    setTicketPaid(hasPaidTicket);
    setBudgetOverride(trip.budgetLimit);
    setParticipantOverride(trip.participantCount);
  };

  const activeTrip: Trip = useMemo(
    () => ({
      ...baseTrip,
      activeOutboundAlternative: outboundAlt,
      activeReturnAlternative: returnAlt,
      budgetLimit: budgetOverride,
      participantCount: participantOverride,
      expenses: baseTrip.expenses.map((exp) =>
        exp.category === "ticket" ? { ...exp, alreadyPaid: ticketPaid } : exp
      ),
    }),
    [
      baseTrip,
      outboundAlt,
      returnAlt,
      budgetOverride,
      participantOverride,
      ticketPaid,
    ]
  );

  const summary = useMemo(
    () => calculateTripSummary(activeTrip, "2026-12-17"),
    [activeTrip]
  );

  const activeOutboundLegs = useMemo(
    () => getActiveSegments(activeTrip.segments, "outbound", outboundAlt),
    [activeTrip.segments, outboundAlt]
  );

  const activeReturnLegs = useMemo(
    () => getActiveSegments(activeTrip.segments, "return", returnAlt),
    [activeTrip.segments, returnAlt]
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
      className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.18 }}
      >
        <Card className="overflow-hidden">
          <CardHeader className="gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">
                    {activeTrip.sampleLabel ?? "Sample Estimate"}
                  </Badge>
                  <Badge variant={isOver || isNear ? "coral" : "lime"}>
                    {summary.budgetAnalysis.label}
                  </Badge>
                </div>
                <CardTitle className="text-xl sm:text-2xl">
                  Interactive Example Budget Dashboard
                </CardTitle>
                <CardDescription>
                  Try switching route styles, group size, or budget to see how
                  GigScene calculates every rupee.
                </CardDescription>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SAMPLE_TRIPS.map((trip) => (
                  <Button
                    key={trip.id}
                    size="sm"
                    variant={
                      trip.id === selectedSampleId ? "primary" : "secondary"
                    }
                    onClick={() => handleSelectSample(trip)}
                  >
                    {trip.name}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleOpenInPlanner}
                >
                  Open in Planner
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Route Style Comparers (Outbound + Return) */}
            <div className="grid gap-4 border-t border-[#26262C] pt-4 lg:grid-cols-2">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-[#9A9AA3]">
                  Outbound Route Style
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ROUTE_ALTERNATIVES.map((alt) => {
                    const altFare = sumTransportByAlternative(
                      activeTrip.segments,
                      "outbound",
                      alt.value
                    );
                    return (
                      <Button
                        key={`out-${alt.value}`}
                        size="sm"
                        variant={
                          outboundAlt === alt.value ? "primary" : "secondary"
                        }
                        onClick={() => setOutboundAlt(alt.value)}
                      >
                        {alt.label} · {formatCurrency(altFare)}
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-[#9A9AA3]">
                  Return Route Style (Separate)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ROUTE_ALTERNATIVES.map((alt) => {
                    const altFare = sumTransportByAlternative(
                      activeTrip.segments,
                      "return",
                      alt.value
                    );
                    return (
                      <Button
                        key={`ret-${alt.value}`}
                        size="sm"
                        variant={
                          returnAlt === alt.value ? "primary" : "secondary"
                        }
                        onClick={() => setReturnAlt(alt.value)}
                      >
                        {alt.label} · {formatCurrency(altFare)}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quick Budget / People / Ticket Controls */}
            <div className="grid gap-4 border-t border-[#26262C] pt-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-[#9A9AA3]">
                  Target Budget (₹)
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setBudgetOverride((prev) => Math.max(500, prev - 500))
                    }
                  >
                    -₹500
                  </Button>
                  <span className="font-display tabular-nums min-w-[84px] text-center text-base font-semibold">
                    {formatCurrency(budgetOverride)}
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setBudgetOverride((prev) => prev + 500)}
                  >
                    +₹500
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-[#9A9AA3]">
                  People Splitting
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setParticipantOverride((prev) => Math.max(1, prev - 1))
                    }
                  >
                    -1
                  </Button>
                  <span className="font-display tabular-nums flex min-w-[64px] items-center justify-center gap-1.5 text-base font-semibold">
                    <Users className="h-4 w-4 text-[#C6FF3D]" />
                    {participantOverride}
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setParticipantOverride((prev) => prev + 1)}
                  >
                    +1
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-[#9A9AA3]">
                  Ticket Status
                </span>
                <Button
                  size="sm"
                  variant={ticketPaid ? "primary" : "secondary"}
                  onClick={() => setTicketPaid((prev) => !prev)}
                >
                  <Ticket className="h-4 w-4" />
                  {ticketPaid ? "Ticket Already Paid" : "Ticket Not Paid Yet"}
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-6">
            {/* Min / Expected / Max */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D] p-4">
                <p className="text-xs text-[#9A9AA3]">
                  Minimum Estimate (Essentials)
                </p>
                <AnimatedCurrency
                  value={summary.minimumTotal}
                  className="font-display tabular-nums mt-1 block text-2xl font-bold text-[#F4F4EF]"
                />
              </div>
              <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D] p-4">
                <p className="text-xs text-[#9A9AA3]">
                  Expected Door-to-Door Total
                </p>
                <AnimatedCurrency
                  value={summary.expectedTotal}
                  className={`font-display tabular-nums mt-1 block text-3xl font-bold ${
                    isOver ? "text-[#FF6B5E]" : "text-[#C6FF3D]"
                  }`}
                />
              </div>
              <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D] p-4">
                <p className="text-xs text-[#9A9AA3]">
                  Maximum Estimate (+15% surge buffer)
                </p>
                <AnimatedCurrency
                  value={summary.maximumTotal}
                  className="font-display tabular-nums mt-1 block text-2xl font-bold text-[#F4F4EF]"
                />
              </div>
            </div>

            {/* Budget Progress */}
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9A9AA3]">
                <span>
                  {summary.budgetAnalysis.difference >= 0
                    ? `${formatCurrency(summary.budgetAnalysis.difference)} remaining in budget`
                    : `${formatCurrency(Math.abs(summary.budgetAnalysis.difference))} over budget`}
                </span>
                <span className="tabular-nums">
                  {summary.budgetAnalysis.percentUsed}% of{" "}
                  {formatCurrency(activeTrip.budgetLimit)}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#26262C]">
                <motion.div
                  initial={false}
                  animate={{ width: `${meterPct}%` }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    isOver || isNear ? "bg-[#FF6B5E]" : "bg-[#C6FF3D]"
                  }`}
                />
              </div>
            </div>

            {/* Visible Outbound & Return Legs */}
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D]/70 p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C6FF3D]">
                    <TrainFront className="h-4 w-4" />
                    Outbound Legs ({outboundAlt})
                  </span>
                  <span className="font-display tabular-nums text-sm font-semibold">
                    {formatCurrency(summary.outboundTransport)}
                  </span>
                </div>
                <ul className="flex flex-col gap-1.5 text-xs text-[#9A9AA3]">
                  {activeOutboundLegs.map((leg) => (
                    <li
                      key={leg.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#151519] px-3 py-2"
                    >
                      <span className="flex items-center gap-1.5 text-[#F4F4EF]">
                        {leg.from}
                        <ArrowRight className="h-3 w-3 text-[#9A9AA3]" />
                        {leg.to}
                      </span>
                      <span className="font-display tabular-nums shrink-0 text-[#C6FF3D]">
                        {formatCurrency(leg.estimatedFare)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D]/70 p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C6FF3D]">
                    <TrainFront className="h-4 w-4" />
                    Return Legs ({returnAlt})
                  </span>
                  <span className="font-display tabular-nums text-sm font-semibold">
                    {formatCurrency(summary.returnTransport)}
                  </span>
                </div>
                <ul className="flex flex-col gap-1.5 text-xs text-[#9A9AA3]">
                  {activeReturnLegs.map((leg) => (
                    <li
                      key={leg.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#151519] px-3 py-2"
                    >
                      <span className="flex items-center gap-1.5 text-[#F4F4EF]">
                        {leg.from}
                        <ArrowRight className="h-3 w-3 text-[#9A9AA3]" />
                        {leg.to}
                      </span>
                      <span className="font-display tabular-nums shrink-0 text-[#C6FF3D]">
                        {formatCurrency(leg.estimatedFare)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Category Breakdown + Weekly Savings */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D]/70 p-4">
                <div className="flex items-center gap-2 text-xs text-[#9A9AA3]">
                  <Utensils className="h-4 w-4 text-[#C6FF3D]" />
                  Ticket / Food / Misc + Buffers
                </div>
                <p className="font-display tabular-nums mt-1 text-base font-semibold">
                  {formatCurrency(summary.ticketTotal)} /{" "}
                  {formatCurrency(summary.foodTotal)} /{" "}
                  {formatCurrency(
                    summary.miscTotal +
                      summary.impulseBuffer +
                      summary.emergencyReserve
                  )}
                </p>
              </div>
              <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D]/70 p-4">
                <div className="flex items-center gap-2 text-xs text-[#9A9AA3]">
                  <Users className="h-4 w-4 text-[#C6FF3D]" />
                  Cash Still Needed / Per Person
                </div>
                <p className="font-display tabular-nums mt-1 text-base font-semibold">
                  {formatCurrency(summary.cashNeededOnTrip)} (
                  {formatCurrency(summary.perPersonCashNeeded)}/ea)
                </p>
              </div>
              <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D]/70 p-4">
                <div className="flex items-center gap-2 text-xs text-[#9A9AA3]">
                  <CalendarClock className="h-4 w-4 text-[#C6FF3D]" />
                  Weekly Savings Target
                </div>
                <p className="font-display tabular-nums mt-1 text-base font-semibold">
                  {formatCurrency(summary.weeklySavings.weeklyTarget)}/wk
                  <span className="ml-1.5 text-xs font-normal text-[#9A9AA3]">
                    ({summary.weeklySavings.weeksLeft} wks left)
                  </span>
                </p>
              </div>
            </div>

            {/* Suggestions & Safety Alerts */}
            {(summary.budgetAnalysis.suggestions.length > 0 ||
              summary.validationIssues.length > 0) && (
              <div className="grid gap-3 md:grid-cols-2">
                {summary.budgetAnalysis.suggestions.length > 0 && (
                  <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D] p-4">
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C6FF3D]">
                      <CheckCircle2 className="h-4 w-4" />
                      Smart Budget Adjustments
                    </p>
                    <ul className="flex flex-col gap-2 text-xs text-[#9A9AA3]">
                      {summary.budgetAnalysis.suggestions.map((tip) => (
                        <li key={tip.id} className="leading-relaxed">
                          <span className="font-medium text-[#F4F4EF]">
                            {tip.title}
                          </span>{" "}
                          (save up to {formatCurrency(tip.potentialSavings)}) —{" "}
                          {tip.detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {summary.validationIssues.length > 0 && (
                  <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D] p-4">
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF6B5E]">
                      <ShieldAlert className="h-4 w-4" />
                      Safety & Completeness Checks
                    </p>
                    <ul className="flex flex-col gap-2 text-xs text-[#9A9AA3]">
                      {summary.validationIssues.map((issue) => (
                        <li
                          key={issue.code}
                          className="flex items-start gap-2 leading-relaxed"
                        >
                          {issue.severity === "info" ? (
                            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6FF3D]" />
                          ) : (
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF6B5E]" />
                          )}
                          <span>{issue.message}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Sticky mobile live total */}
      <div className="sticky bottom-3 z-30 flex items-center justify-between rounded-2xl border border-white/[0.1] bg-[#151519]/80 px-4 py-3 shadow-lg backdrop-blur-xl sm:hidden">
        <div>
          <p className="text-[11px] text-[#9A9AA3]">Expected Total (Est.)</p>
          <p
            className={`font-display tabular-nums text-lg font-bold ${
              isOver ? "text-[#FF6B5E]" : "text-[#C6FF3D]"
            }`}
          >
            {formatCurrency(summary.expectedTotal)}
          </p>
        </div>
        <Badge variant={isOver || isNear ? "coral" : "lime"}>
          {summary.budgetAnalysis.label}
        </Badge>
      </div>
    </section>
  );
}
