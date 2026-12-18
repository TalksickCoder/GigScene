"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  Info,
  ShieldAlert,
  Sparkles,
  Ticket,
  TrainFront,
  Users,
  Utensils,
  Wallet,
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
import { calculateTripSummary, formatCurrency } from "@/engine";
import type { Trip } from "@/types/trip";

interface TripDashboardProps {
  trip: Trip;
  onUpdateTrip: (updated: Trip) => Promise<void>;
  onJumpToTab: (tab: "journey" | "food" | "extras") => void;
}

/** Complete Phase 1 Budget Dashboard, Analyzer, Weekly Savings & Share Summary. */
export function TripDashboard({
  trip,
  onUpdateTrip,
  onJumpToTab,
}: TripDashboardProps) {
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => calculateTripSummary(trip), [trip]);
  const isOver = summary.budgetAnalysis.status === "over_budget";
  const isNear = summary.budgetAnalysis.status === "near_limit";
  const meterPct = Math.min(100, summary.budgetAnalysis.percentUsed);

  const breakdownRows = [
    {
      label: "Outbound Transport",
      amount: summary.outboundTransport,
      icon: TrainFront,
      tab: "journey" as const,
      hint: `Route: ${trip.activeOutboundAlternative}`,
    },
    {
      label: "Return Transport",
      amount: summary.returnTransport,
      icon: TrainFront,
      tab: "journey" as const,
      hint: `Route: ${trip.activeReturnAlternative}`,
    },
    {
      label: "Ticket / Entry",
      amount: summary.ticketTotal,
      icon: Ticket,
      tab: "extras" as const,
      hint:
        summary.alreadyPaidTotal > 0
          ? `${formatCurrency(summary.alreadyPaidTotal, trip.currency)} already paid`
          : "Not paid yet",
    },
    {
      label: "Food & Hydration",
      amount: summary.foodTotal,
      icon: Utensils,
      tab: "food" as const,
      hint: "Includes essentials & optional treats",
    },
    {
      label: "Miscellaneous",
      amount: summary.miscTotal,
      icon: Wallet,
      tab: "extras" as const,
      hint: "Merch, locker, parking, extras",
    },
    {
      label: "Impulse Spending Buffer",
      amount: summary.impulseBuffer,
      icon: Sparkles,
      tab: "extras" as const,
      hint: "Guilt-free spontaneous buffer",
    },
    {
      label: "Emergency Reserve",
      amount: summary.emergencyReserve,
      icon: ShieldAlert,
      tab: "extras" as const,
      hint: "Protected safe-return backup",
    },
  ];

  const handleCopySummary = async () => {
    const lines = [
      `GigScene Budget Estimate — ${trip.name}`,
      `${trip.startLocation} -> ${trip.venueName} | ${trip.tripDate}`,
      ``,
      `Expected Total: ${formatCurrency(summary.expectedTotal, trip.currency)} (Estimate)`,
      `Range: ${formatCurrency(summary.minimumTotal, trip.currency)} min – ${formatCurrency(summary.maximumTotal, trip.currency)} max`,
      `• Outbound: ${formatCurrency(summary.outboundTransport, trip.currency)}`,
      `• Return: ${formatCurrency(summary.returnTransport, trip.currency)}`,
      `• Ticket: ${formatCurrency(summary.ticketTotal, trip.currency)}`,
      `• Food: ${formatCurrency(summary.foodTotal, trip.currency)}`,
      `• Misc + Buffers: ${formatCurrency(summary.miscTotal + summary.impulseBuffer + summary.emergencyReserve, trip.currency)}`,
      ``,
      `People: ${trip.participantCount} (${formatCurrency(summary.perPersonExpected, trip.currency)}/person)`,
      `Cash still needed: ${formatCurrency(summary.cashNeededOnTrip, trip.currency)}`,
      `Status: ${summary.budgetAnalysis.label} (Target ${formatCurrency(trip.budgetLimit, trip.currency)})`,
    ];

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(lines.join("\n"));
      } else {
        const area = document.createElement("textarea");
        area.value = lines.join("\n");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Estimate Range Cards (Min / Expected / Max) */}
      <Card>
        <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <Badge variant={isOver || isNear ? "coral" : "lime"}>
                {summary.budgetAnalysis.label}
              </Badge>
              <Badge variant="neutral">All totals marked as estimates</Badge>
            </div>
            <CardTitle className="text-xl sm:text-2xl">
              Experience Budget Dashboard
            </CardTitle>
            <CardDescription>
              Complete door-to-door breakdown from {trip.startLocation} back home.
            </CardDescription>
          </div>

          <Button variant="secondary" onClick={handleCopySummary}>
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#C6FF3D]" />
                Copied Summary
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Share Summary
              </>
            )}
          </Button>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D] p-4">
              <p className="text-xs text-[#9A9AA3]">
                Minimum Estimate (Essentials)
              </p>
              <AnimatedCurrency
                value={summary.minimumTotal}
                currency={trip.currency}
                className="font-display tabular-nums mt-1 block text-2xl font-bold text-[#F4F4EF]"
              />
              <p className="mt-1 text-[11px] text-[#9A9AA3]">
                Excludes optional items &amp; buffers
              </p>
            </div>

            <div className="rounded-2xl border border-[#C6FF3D]/35 bg-[#0B0B0D] p-4">
              <p className="text-xs text-[#9A9AA3]">
                Expected Door-to-Door (Est.)
              </p>
              <AnimatedCurrency
                value={summary.expectedTotal}
                currency={trip.currency}
                className={`font-display tabular-nums mt-1 block text-3xl font-bold ${
                  isOver ? "text-[#FF6B5E]" : "text-[#C6FF3D]"
                }`}
              />
              <p className="mt-1 text-[11px] text-[#9A9AA3]">
                Cash still needed:{" "}
                <strong className="text-[#F4F4EF]">
                  {formatCurrency(summary.cashNeededOnTrip, trip.currency)}
                </strong>
              </p>
            </div>

            <div className="rounded-2xl border border-[#26262C] bg-[#0B0B0D] p-4">
              <p className="text-xs text-[#9A9AA3]">
                Maximum Estimate (+15% surge)
              </p>
              <AnimatedCurrency
                value={summary.maximumTotal}
                currency={trip.currency}
                className="font-display tabular-nums mt-1 block text-2xl font-bold text-[#F4F4EF]"
              />
              <p className="mt-1 text-[11px] text-[#9A9AA3]">
                Covers late-night fare or food swings
              </p>
            </div>
          </div>

          {/* Animated Budget Meter + Live Controls */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#26262C] bg-[#0B0B0D]/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#F4F4EF]">
                {summary.budgetAnalysis.difference >= 0
                  ? `${formatCurrency(summary.budgetAnalysis.difference, trip.currency)} remaining in your ${formatCurrency(trip.budgetLimit, trip.currency)} budget`
                  : `${formatCurrency(Math.abs(summary.budgetAnalysis.difference), trip.currency)} over your ${formatCurrency(trip.budgetLimit, trip.currency)} budget`}
              </span>
              <span className="tabular-nums text-[#9A9AA3]">
                {summary.budgetAnalysis.percentUsed}% used
              </span>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-[#26262C]">
              <motion.div
                initial={false}
                animate={{ width: `${meterPct}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className={`h-full rounded-full ${
                  isOver || isNear ? "bg-[#FF6B5E]" : "bg-[#C6FF3D]"
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2 text-xs text-[#9A9AA3]">
                <span>Adjust Budget:</span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    onUpdateTrip({
                      ...trip,
                      budgetLimit: Math.max(0, trip.budgetLimit - 250),
                    })
                  }
                >
                  -250
                </Button>
                <span className="font-display tabular-nums font-semibold text-[#F4F4EF]">
                  {formatCurrency(trip.budgetLimit, trip.currency)}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    onUpdateTrip({
                      ...trip,
                      budgetLimit: trip.budgetLimit + 250,
                    })
                  }
                >
                  +250
                </Button>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#9A9AA3]">
                <span>People:</span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    onUpdateTrip({
                      ...trip,
                      participantCount: Math.max(1, trip.participantCount - 1),
                    })
                  }
                >
                  -1
                </Button>
                <span className="font-display tabular-nums font-semibold text-[#F4F4EF]">
                  {trip.participantCount}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    onUpdateTrip({
                      ...trip,
                      participantCount: trip.participantCount + 1,
                    })
                  }
                >
                  +1
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Savings Plan + Equal Group Split */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C6FF3D]">
              <CalendarClock className="h-4 w-4" />
              Weekly Savings Plan
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <p className="font-display tabular-nums text-3xl font-bold text-[#F4F4EF]">
              {formatCurrency(summary.weeklySavings.weeklyTarget, trip.currency)}
              <span className="text-base font-normal text-[#9A9AA3]">
                {" "}
                / week
              </span>
            </p>
            <p className="text-xs leading-relaxed text-[#9A9AA3]">
              {summary.weeklySavings.isPastOrToday
                ? `Event date is today or passed. Keep ${formatCurrency(summary.weeklySavings.amountRemainingToSave, trip.currency)} ready.`
                : `${summary.weeklySavings.daysUntilTrip} days (${summary.weeklySavings.weeksLeft} weeks) until ${trip.tripDate} to save ${formatCurrency(summary.weeklySavings.amountRemainingToSave, trip.currency)} still needed.`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C6FF3D]">
              <Users className="h-4 w-4" />
              Equal Group Split ({trip.participantCount}{" "}
              {trip.participantCount === 1 ? "person" : "people"})
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <p className="font-display tabular-nums text-3xl font-bold text-[#F4F4EF]">
              {formatCurrency(summary.perPersonExpected, trip.currency)}
              <span className="text-base font-normal text-[#9A9AA3]">
                {" "}
                / person
              </span>
            </p>
            <p className="text-xs leading-relaxed text-[#9A9AA3]">
              Cash still needed per person:{" "}
              <strong className="text-[#F4F4EF]">
                {formatCurrency(summary.perPersonCashNeeded, trip.currency)}
              </strong>{" "}
              (custom unequal splits unlock in Phase 3).
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Full Cost Breakdown</CardTitle>
          <CardDescription>
            Click any row to edit that category directly.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {breakdownRows.map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.label}
                type="button"
                onClick={() => onJumpToTab(row.tab)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#26262C] bg-[#0B0B0D]/75 px-4 py-3 text-left transition-colors hover:border-[#3A3A44] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#151519] text-[#C6FF3D]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#F4F4EF]">
                      {row.label}
                    </p>
                    <p className="text-xs text-[#9A9AA3]">{row.hint}</p>
                  </div>
                </div>
                <span className="font-display tabular-nums text-base font-bold text-[#F4F4EF]">
                  {formatCurrency(row.amount, trip.currency)}
                </span>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Budget Suggestions & Safety Checks */}
      {(summary.budgetAnalysis.suggestions.length > 0 ||
        summary.validationIssues.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {summary.budgetAnalysis.suggestions.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C6FF3D]">
                  <CheckCircle2 className="h-4 w-4" />
                  Smart Budget Suggestions
                </p>
              </CardHeader>
              <CardContent className="flex flex-col gap-2.5 text-xs text-[#9A9AA3]">
                {summary.budgetAnalysis.suggestions.map((tip) => (
                  <div
                    key={tip.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-[#26262C] bg-[#0B0B0D]/70 p-3 leading-relaxed sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-[#F4F4EF]">
                        {tip.title} · save up to{" "}
                        <span className="text-[#C6FF3D]">
                          {formatCurrency(tip.potentialSavings, trip.currency)}
                        </span>
                      </p>
                      <p className="mt-0.5">{tip.detail}</p>
                    </div>

                    {tip.id === "compare-outbound-cheapest" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="shrink-0"
                        onClick={() =>
                          onUpdateTrip({
                            ...trip,
                            activeOutboundAlternative: "cheapest",
                          })
                        }
                      >
                        Apply Cheapest
                      </Button>
                    )}
                    {tip.id === "compare-return-cheapest" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="shrink-0"
                        onClick={() =>
                          onUpdateTrip({
                            ...trip,
                            activeReturnAlternative: "cheapest",
                          })
                        }
                      >
                        Apply Cheapest
                      </Button>
                    )}
                    {tip.id === "trim-optional-items" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="shrink-0"
                        onClick={() => onJumpToTab("food")}
                      >
                        Review Food
                      </Button>
                    )}
                    {tip.id === "review-impulse-buffer" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="shrink-0"
                        onClick={() => onJumpToTab("extras")}
                      >
                        Adjust Buffer
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {summary.validationIssues.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF6B5E]">
                  <ShieldAlert className="h-4 w-4" />
                  Safety &amp; Completeness Checks
                </p>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs text-[#9A9AA3]">
                {summary.validationIssues.map((issue) => (
                  <div
                    key={issue.code}
                    className="flex items-start gap-2 rounded-xl border border-[#26262C] bg-[#0B0B0D]/70 p-3 leading-relaxed"
                  >
                    {issue.severity === "info" ? (
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6FF3D]" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF6B5E]" />
                    )}
                    <span>{issue.message}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
