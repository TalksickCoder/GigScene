"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  Plus,
  ShieldCheck,
  Sparkles,
  TrainFront,
} from "lucide-react";
import { AnimatedCurrency } from "@/components/motion/animated-number";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EXPERIENCE_LABELS } from "@/data/presets";
import { applyStarterPlanToTrip } from "@/data/starterTemplates";
import {
  calculateTripSummary,
  formatCurrency,
  getActiveSegments,
  sumTransportByAlternative,
} from "@/engine";
import type {
  JourneyDirection,
  RouteAlternative,
  Segment,
  TransportMode,
  Trip,
} from "@/types/trip";
import { JourneyTimeline } from "./journey-timeline";
import {
  SegmentForm,
  segmentToDraft,
  type SegmentDraft,
} from "./segment-form";

const ALTERNATIVES: { value: RouteAlternative; label: string }[] = [
  { value: "cheapest", label: "Cheapest" },
  { value: "balanced", label: "Balanced" },
  { value: "convenient", label: "Most Convenient" },
];

function createSegmentId(prefix = "seg"): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface JourneyPlannerProps {
  trip: Trip;
  onUpdateTrip: (updated: Trip) => Promise<void>;
  savedJustNow: boolean;
  embedded?: boolean;
}

type EditorState =
  | { mode: "closed" }
  | { mode: "add"; initialDraft: SegmentDraft; insertAfterIndex?: number }
  | { mode: "edit"; segmentId: string; initialDraft: SegmentDraft };

/** Complete Outbound + Return Journey Planner with route alternatives & timeline. */
export function JourneyPlanner({
  trip,
  onUpdateTrip,
  savedJustNow,
  embedded = false,
}: JourneyPlannerProps) {
  const [direction, setDirection] = useState<JourneyDirection>("outbound");
  const [editor, setEditor] = useState<EditorState>({ mode: "closed" });

  const activeAlt: RouteAlternative =
    direction === "outbound"
      ? trip.activeOutboundAlternative
      : trip.activeReturnAlternative;

  const activeSegments = useMemo(
    () => getActiveSegments(trip.segments, direction, activeAlt),
    [trip.segments, direction, activeAlt]
  );

  const summary = useMemo(() => calculateTripSummary(trip), [trip]);
  const isOver = summary.budgetAnalysis.status === "over_budget";

  const totalDurationMins = useMemo(
    () =>
      activeSegments.reduce(
        (sum, s) => sum + (s.durationMins || 0) + (s.waitingMins || 0),
        0
      ),
    [activeSegments]
  );

  const commitSegmentsForActiveSlot = async (
    nextDirectionSegments: Segment[]
  ) => {
    const normalized = nextDirectionSegments.map((s, idx) => ({
      ...s,
      sortOrder: idx + 1,
    }));
    const others = trip.segments.filter(
      (s) => !(s.direction === direction && s.alternative === activeAlt)
    );
    await onUpdateTrip({
      ...trip,
      segments: [...others, ...normalized],
    });
  };

  const handleAlternativeChange = async (alt: RouteAlternative) => {
    setEditor({ mode: "closed" });
    await onUpdateTrip(
      direction === "outbound"
        ? { ...trip, activeOutboundAlternative: alt }
        : { ...trip, activeReturnAlternative: alt }
    );
  };

  const handleSaveDraft = async (draft: SegmentDraft) => {
    const fare = Math.max(0, Number(draft.estimatedFare || 0));
    const actual =
      draft.actualFare.trim() !== ""
        ? Math.max(0, Number(draft.actualFare))
        : undefined;
    const distance =
      draft.distanceKm.trim() !== ""
        ? Math.max(0, Number(draft.distanceKm))
        : undefined;

    if (editor.mode === "edit") {
      const updated = activeSegments.map((s) =>
        s.id === editor.segmentId
          ? {
              ...s,
              from: draft.from.trim(),
              to: draft.to.trim(),
              mode: draft.mode,
              distanceKm: distance,
              durationMins: Math.max(0, Number(draft.durationMins || 0)),
              waitingMins: Math.max(0, Number(draft.waitingMins || 0)),
              departureTime: draft.departureTime || undefined,
              arrivalTime: draft.arrivalTime || undefined,
              estimatedFare: fare,
              actualFare: actual,
              priceSource: draft.priceSource,
              notes: draft.notes.trim() || undefined,
            }
          : s
      );
      await commitSegmentsForActiveSlot(updated);
      setEditor({ mode: "closed" });
      return;
    }

    if (editor.mode === "add") {
      const newSeg: Segment = {
        id: `seg-${Date.now()}`,
        direction,
        alternative: activeAlt,
        sortOrder: activeSegments.length + 1,
        from: draft.from.trim(),
        to: draft.to.trim(),
        mode: draft.mode,
        distanceKm: distance,
        durationMins: Math.max(0, Number(draft.durationMins || 0)),
        waitingMins: Math.max(0, Number(draft.waitingMins || 0)),
        departureTime: draft.departureTime || undefined,
        arrivalTime: draft.arrivalTime || undefined,
        estimatedFare: fare,
        actualFare: actual,
        priceSource: draft.priceSource,
        notes: draft.notes.trim() || undefined,
      };

      const nextList = [...activeSegments];
      if (
        editor.insertAfterIndex !== undefined &&
        editor.insertAfterIndex >= 0
      ) {
        nextList.splice(editor.insertAfterIndex + 1, 0, newSeg);
      } else {
        nextList.push(newSeg);
      }

      await commitSegmentsForActiveSlot(nextList);
      setEditor({ mode: "closed" });
    }
  };

  const handleDeleteSegment = async (id: string) => {
    const nextList = activeSegments.filter((s) => s.id !== id);
    await commitSegmentsForActiveSlot(nextList);
  };

  const handleMoveSegment = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= activeSegments.length) return;
    const copy = [...activeSegments];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    await commitSegmentsForActiveSlot(copy);
  };

  const handleDuplicateSegment = async (seg: Segment) => {
    const idx = activeSegments.findIndex((s) => s.id === seg.id);
    const clone: Segment = {
      ...seg,
      id: `seg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };
    const copy = [...activeSegments];
    copy.splice(idx + 1, 0, clone);
    await commitSegmentsForActiveSlot(copy);
  };

  const handleCopyReverseOutbound = async () => {
    const outboundLegs = getActiveSegments(
      trip.segments,
      "outbound",
      trip.activeOutboundAlternative
    );
    if (outboundLegs.length === 0) return;

    const reversed: Segment[] = outboundLegs
      .slice()
      .reverse()
      .map((leg, idx) => ({
        ...leg,
        id: `seg-ret-${Date.now()}-${idx}`,
        direction: "return",
        alternative: activeAlt,
        sortOrder: idx + 1,
        from: leg.to,
        to: leg.from,
        departureTime: undefined,
        arrivalTime: undefined,
        priceSource: "provider_estimate",
        notes: leg.notes
          ? `${leg.notes} (verify return fare)`
          : "Reversed from outbound — check late-night fare",
      }));

    await commitSegmentsForActiveSlot(reversed);
  };

  const openAddSegment = () => {
    const lastSeg = activeSegments[activeSegments.length - 1];
    const defaultFrom = lastSeg
      ? lastSeg.to
      : direction === "outbound"
        ? trip.startLocation
        : trip.venueName;
    const defaultTo =
      !lastSeg && direction === "return" ? trip.startLocation : "";

    setEditor({
      mode: "add",
      initialDraft: segmentToDraft({
        from: defaultFrom,
        to: defaultTo,
      }),
    });
  };

  const quickAddPresetLeg = async (
    label: string,
    mode: TransportMode,
    fare: number,
    durationMins: number
  ) => {
    const lastSeg = activeSegments[activeSegments.length - 1];
    const defaultFrom = lastSeg
      ? lastSeg.to
      : direction === "outbound"
        ? trip.startLocation
        : trip.venueName;
    const defaultTo =
      direction === "outbound" ? trip.venueName : trip.startLocation;

    const newSeg: Segment = {
      id: createSegmentId("seg-q"),
      direction,
      alternative: activeAlt,
      sortOrder: activeSegments.length + 1,
      from: defaultFrom,
      to: lastSeg ? "Next Stop (tap Edit)" : defaultTo,
      mode,
      durationMins,
      waitingMins: 5,
      estimatedFare: fare,
      priceSource: "provider_estimate",
      notes: `Quick-added ${label} estimate (tap Edit to adjust)`,
    };
    await commitSegmentsForActiveSlot([...activeSegments, newSeg]);
  };

  const handleAutoFillStarter = async () => {
    const enriched = applyStarterPlanToTrip(trip);
    await onUpdateTrip(enriched);
  };

  const outboundActiveLegsCount = getActiveSegments(
    trip.segments,
    "outbound",
    trip.activeOutboundAlternative
  ).length;

  return (
    <div
      className={
        embedded
          ? "flex flex-col gap-6"
          : "mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6"
      }
    >
      {!embedded && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/trips"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A9AA3] transition-colors hover:text-[#F4F4EF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Saved Trips
            </Link>

            <div className="flex items-center gap-2">
              {savedJustNow && (
                <Badge variant="lime">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Saved locally
                </Badge>
              )}
              <Badge variant="neutral">
                {EXPERIENCE_LABELS[trip.experienceType]}
              </Badge>
            </div>
          </div>

          <Card>
            <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {trip.name}
                </h1>
                <p className="text-xs text-[#9A9AA3] sm:text-sm">
                  {trip.startLocation} → {trip.venueName} · {trip.tripDate} ·{" "}
                  {trip.participantCount} person(s)
                </p>
              </div>

              <div className="flex items-center gap-5">
                <div>
                  <p className="text-[11px] text-[#9A9AA3]">
                    Door-to-Door Expected
                  </p>
                  <AnimatedCurrency
                    value={summary.expectedTotal}
                    currency={trip.currency}
                    className={`font-display tabular-nums text-2xl font-bold sm:text-3xl ${
                      isOver ? "text-[#FF6B5E]" : "text-[#C6FF3D]"
                    }`}
                  />
                </div>
                <div className="border-l border-[#26262C] pl-5">
                  <p className="text-[11px] text-[#9A9AA3]">Target Budget</p>
                  <p className="font-display tabular-nums text-lg font-semibold">
                    {formatCurrency(trip.budgetLimit, trip.currency)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Outbound vs Return Direction Tabs */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setDirection("outbound");
            setEditor({ mode: "closed" });
          }}
          className={`flex items-center justify-between rounded-[20px] border p-4 text-left transition-colors cursor-pointer ${
            direction === "outbound"
              ? "border-[#C6FF3D] bg-[#C6FF3D]/10"
              : "border-[#26262C] bg-[#151519] hover:border-[#3A3A44]"
          }`}
        >
          <div>
            <p className="font-display text-base font-semibold text-[#F4F4EF]">
              Outbound Journey
            </p>
            <p className="text-xs text-[#9A9AA3]">
              {trip.startLocation} → {trip.venueName}
            </p>
          </div>
          <span className="font-display tabular-nums text-base font-bold text-[#C6FF3D]">
            {formatCurrency(summary.outboundTransport, trip.currency)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setDirection("return");
            setEditor({ mode: "closed" });
          }}
          className={`flex items-center justify-between rounded-[20px] border p-4 text-left transition-colors cursor-pointer ${
            direction === "return"
              ? "border-[#C6FF3D] bg-[#C6FF3D]/10"
              : "border-[#26262C] bg-[#151519] hover:border-[#3A3A44]"
          }`}
        >
          <div>
            <p className="font-display text-base font-semibold text-[#F4F4EF]">
              Return Journey
            </p>
            <p className="text-xs text-[#9A9AA3]">
              {trip.venueName} → {trip.startLocation}
            </p>
          </div>
          <span className="font-display tabular-nums text-base font-bold text-[#C6FF3D]">
            {formatCurrency(summary.returnTransport, trip.currency)}
          </span>
        </button>
      </div>

      {/* Return Safety Reminder + Reverse Helper */}
      {direction === "return" && (
        <div className="flex flex-col justify-between gap-3 rounded-[20px] border border-[#C6FF3D]/30 bg-[#C6FF3D]/8 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F4F4EF]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF3D]" />
            <span>
              <strong>Return safety check:</strong> Never assume return fares or
              schedules match outbound. Late-night cabs cost more and last
              trains/buses stop early — confirm a safe ride home.
            </span>
          </div>

          {outboundActiveLegsCount > 0 && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleCopyReverseOutbound}
              className="shrink-0"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Copy & Reverse Outbound
            </Button>
          )}
        </div>
      )}

      {/* Route Alternative Selector (Cheapest / Balanced / Most Convenient) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#9A9AA3]">
            Route Option:
          </span>
          {ALTERNATIVES.map((alt) => {
            const altLegs = getActiveSegments(
              trip.segments,
              direction,
              alt.value
            ).length;
            const altTotal = sumTransportByAlternative(
              trip.segments,
              direction,
              alt.value
            );
            return (
              <Button
                key={alt.value}
                size="sm"
                variant={activeAlt === alt.value ? "primary" : "secondary"}
                onClick={() => handleAlternativeChange(alt.value)}
              >
                {alt.label} · {formatCurrency(altTotal, trip.currency)} (
                {altLegs})
              </Button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-[#9A9AA3]">
          <span>
            {activeSegments.length} leg(s) · {totalDurationMins} mins door-to-door
          </span>
          {editor.mode === "closed" && (
            <Button size="sm" onClick={openAddSegment}>
              <Plus className="h-3.5 w-3.5" />
              Add Leg
            </Button>
          )}
        </div>
      </div>

      {/* 1-Tap Quick-Add Bar */}
      {editor.mode === "closed" && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#26262C] bg-[#151519]/80 px-4 py-3">
          <span className="text-xs font-medium text-[#9A9AA3]">
            1-Tap Quick Add:
          </span>
          {[
            { label: "Auto", mode: "auto" as const, fare: 80, mins: 15 },
            { label: "City Bus", mode: "bus" as const, fare: 25, mins: 30 },
            {
              label: "Metro/Local",
              mode: "metro" as const,
              fare: 20,
              mins: 20,
            },
            {
              label: "Train",
              mode: "intercity_train" as const,
              fare: 150,
              mins: 90,
            },
            { label: "Uber/Ola", mode: "taxi" as const, fare: 350, mins: 25 },
          ].map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() =>
                quickAddPresetLeg(q.label, q.mode, q.fare, q.mins)
              }
              className="rounded-full border border-[#26262C] bg-[#0B0B0D] px-3 py-1 text-xs text-[#F4F4EF] transition-colors hover:border-[#C6FF3D] hover:text-[#C6FF3D] cursor-pointer"
            >
              + {q.label} ({formatCurrency(q.fare, trip.currency)})
            </button>
          ))}
        </div>
      )}

      {/* Active Segment Form (Add or Edit) */}
      {editor.mode !== "closed" && (
        <SegmentForm
          title={
            editor.mode === "edit"
              ? "Edit Journey Leg"
              : `Add ${direction === "outbound" ? "Outbound" : "Return"} Leg (${activeAlt})`
          }
          currency={trip.currency}
          initialDraft={editor.initialDraft}
          onSave={handleSaveDraft}
          onCancel={() => setEditor({ mode: "closed" })}
        />
      )}

      {/* Visual Timeline or Empty Prompt */}
      {activeSegments.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="mx-auto flex max-w-md flex-col items-center gap-3">
            <TrainFront className="h-8 w-8 text-[#C6FF3D]" />
            <h2 className="font-display text-lg font-semibold">
              No {direction} legs added for &ldquo;{activeAlt}&rdquo; yet
            </h2>
            <p className="text-xs leading-relaxed text-[#9A9AA3]">
              {direction === "outbound"
                ? `Start from ${trip.startLocation} and add each auto, bus, train, or metro leg until you reach ${trip.venueName}.`
                : `Plan how you'll get from ${trip.venueName} back to ${trip.startLocation}. You can add legs manually or copy & reverse your outbound route.`}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {trip.segments.length === 0 && (
                <Button onClick={handleAutoFillStarter}>
                  <Sparkles className="h-4 w-4" />
                  Auto-fill Starter Routes
                </Button>
              )}
              <Button
                variant={trip.segments.length === 0 ? "secondary" : "primary"}
                onClick={openAddSegment}
              >
                <Plus className="h-4 w-4" />
                Add Leg Manually
              </Button>
              {direction === "return" && outboundActiveLegsCount > 0 && (
                <Button variant="secondary" onClick={handleCopyReverseOutbound}>
                  <ArrowLeftRight className="h-4 w-4" />
                  Copy & Reverse Outbound
                </Button>
              )}
            </div>
          </div>
        </Card>
      ) : (
        <JourneyTimeline
          segments={activeSegments}
          currency={trip.currency}
          onEdit={(seg) =>
            setEditor({
              mode: "edit",
              segmentId: seg.id,
              initialDraft: segmentToDraft(seg),
            })
          }
          onDelete={handleDeleteSegment}
          onMove={handleMoveSegment}
          onDuplicate={handleDuplicateSegment}
          onAddTransferAfter={(seg) => {
            const idx = activeSegments.findIndex((s) => s.id === seg.id);
            setEditor({
              mode: "add",
              insertAfterIndex: idx,
              initialDraft: segmentToDraft({ from: seg.to }),
            });
          }}
        />
      )}

      {/* Return missing warning if user hasn't added return legs */}
      {summary.returnTransport === 0 &&
        getActiveSegments(trip.segments, "return", trip.activeReturnAlternative)
          .length === 0 && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#FF6B5E]/35 bg-[#FF6B5E]/10 px-4 py-3 text-xs text-[#FF6B5E]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              No return legs planned yet — switch to the Return Journey tab to
              confirm your ride home.
            </span>
          </div>
        )}

      {!embedded && (
        <div className="sticky bottom-3 z-30 flex items-center justify-between rounded-2xl border border-[#26262C] bg-[#151519]/95 px-4 py-3 shadow-lg backdrop-blur-md sm:hidden">
          <div>
            <p className="text-[11px] text-[#9A9AA3]">
              {direction === "outbound" ? "Outbound" : "Return"}:{" "}
              {formatCurrency(
                direction === "outbound"
                  ? summary.outboundTransport
                  : summary.returnTransport,
                trip.currency
              )}
            </p>
            <p
              className={`font-display tabular-nums text-lg font-bold ${
                isOver ? "text-[#FF6B5E]" : "text-[#C6FF3D]"
              }`}
            >
              Total {formatCurrency(summary.expectedTotal, trip.currency)}
            </p>
          </div>
          <Badge variant={isOver ? "coral" : "lime"}>
            {summary.budgetAnalysis.label}
          </Badge>
        </div>
      )}
    </div>
  );
}
