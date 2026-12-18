"use client";

import { useState } from "react";
import { AlertTriangle, Check, ChevronDown, Route, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { TRANSIT_REFERENCE_PRESETS } from "@/data/presets";
import { formatCurrency, getCurrencySymbol } from "@/engine";
import type { RouteEstimate } from "@/services/routes";
import type {
  CurrencyCode,
  GeoPoint,
  PriceSource,
  Segment,
  TransportMode,
} from "@/types/trip";
import { TRANSPORT_MODES } from "./transport-meta";

export interface SegmentDraft {
  from: string;
  to: string;
  fromCoords?: GeoPoint;
  toCoords?: GeoPoint;
  pathCoords?: [number, number][];
  mode: TransportMode;
  distanceKm: string;
  durationMins: string;
  waitingMins: string;
  departureTime: string;
  arrivalTime: string;
  estimatedFare: string;
  actualFare: string;
  priceSource: PriceSource;
  notes: string;
}

export function segmentToDraft(segment?: Partial<Segment>): SegmentDraft {
  return {
    from: segment?.from ?? "",
    to: segment?.to ?? "",
    fromCoords: segment?.fromCoords,
    toCoords: segment?.toCoords,
    pathCoords: segment?.pathCoords,
    mode: segment?.mode ?? "auto",
    distanceKm:
      segment?.distanceKm !== undefined ? String(segment.distanceKm) : "",
    durationMins:
      segment?.durationMins !== undefined ? String(segment.durationMins) : "20",
    waitingMins:
      segment?.waitingMins !== undefined ? String(segment.waitingMins) : "5",
    departureTime: segment?.departureTime ?? "",
    arrivalTime: segment?.arrivalTime ?? "",
    estimatedFare:
      segment?.estimatedFare !== undefined ? String(segment.estimatedFare) : "",
    actualFare:
      segment?.actualFare !== undefined ? String(segment.actualFare) : "",
    priceSource: segment?.priceSource ?? "user_entered",
    notes: segment?.notes ?? "",
  };
}

interface SegmentFormProps {
  title: string;
  currency: CurrencyCode;
  initialDraft: SegmentDraft;
  onSave: (draft: SegmentDraft) => void;
  onCancel: () => void;
}

/** Add/Edit form for one journey leg with Indian quick-fill reference presets. */
export function SegmentForm({
  title,
  currency,
  initialDraft,
  onSave,
  onCancel,
}: SegmentFormProps) {
  const [draft, setDraft] = useState<SegmentDraft>(initialDraft);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [routeHint, setRouteHint] = useState<RouteEstimate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const symbol = getCurrencySymbol(currency);

  const handleAutoEstimateRoute = async () => {
    if (!draft.from.trim() || !draft.to.trim()) {
      setError("Enter both 'From' and 'To' first to estimate distance and time.");
      return;
    }

    setEstimating(true);
    setError(null);
    setRouteHint(null);

    try {
      const res = await fetch("/api/routes/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from: draft.from.trim(),
          to: draft.to.trim(),
          mode: draft.mode,
        }),
      });
      const data = (await res.json()) as RouteEstimate & { error?: string };

      if (!res.ok) {
        setError(data.error || "Could not estimate route right now — enter manually.");
        setEstimating(false);
        return;
      }

      setRouteHint(data);
      setDraft((prev) => ({
        ...prev,
        fromCoords: data.fromPoint,
        toCoords: data.toPoint,
        pathCoords: data.pathCoords,
        distanceKm: String(data.distanceKm),
        durationMins: String(data.durationMins),
        estimatedFare:
          prev.estimatedFare.trim() === ""
            ? String(data.suggestedFareInr)
            : prev.estimatedFare,
        priceSource:
          prev.estimatedFare.trim() === ""
            ? "provider_estimate"
            : prev.priceSource,
      }));
    } catch {
      setError("Network unavailable — enter distance, duration, and fare manually.");
    } finally {
      setEstimating(false);
    }
  };

  const applyPreset = (
    mode: TransportMode,
    amount: number,
    note: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      mode,
      estimatedFare: String(amount),
      priceSource: "provider_estimate",
      notes: prev.notes || note,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.from.trim() || !draft.to.trim()) {
      setError("Please enter both starting point and drop-off stop.");
      return;
    }
    const fare = Number(draft.estimatedFare || 0);
    const dur = Number(draft.durationMins || 0);
    const wait = Number(draft.waitingMins || 0);
    if (fare < 0 || dur < 0 || wait < 0) {
      setError("Fare, duration, and waiting time cannot be negative.");
      return;
    }
    setError(null);
    onSave(draft);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-[20px] border border-[#C6FF3D]/40 bg-[#151519] p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-[#F4F4EF]">
          {title}
        </h3>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          <X className="h-4 w-4" />
          Cancel
        </Button>
      </div>

      {/* Reference Quick-Fill Presets */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#9A9AA3]">
            Quick-fill typical India estimates:
          </span>
          <Badge variant="neutral">Editable estimates</Badge>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TRANSIT_REFERENCE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                applyPreset(
                  preset.mode ?? "auto",
                  preset.suggestedAmount,
                  preset.sourceNote
                )
              }
              className="rounded-full border border-[#26262C] bg-[#0B0B0D] px-3 py-1 text-xs text-[#F4F4EF] transition-colors hover:border-[#C6FF3D] hover:text-[#C6FF3D] cursor-pointer"
            >
              {preset.label.split(" (")[0]} · {symbol}
              {preset.suggestedAmount}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FF6B5E]/40 bg-[#FF6B5E]/10 px-3.5 py-2.5 text-xs text-[#FF6B5E]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="seg-from">From *</Label>
          <Input
            id="seg-from"
            placeholder="e.g., Wakad, Pune"
            value={draft.from}
            onChange={(e) =>
              setDraft({
                ...draft,
                from: e.target.value,
                fromCoords: undefined,
                pathCoords: undefined,
              })
            }
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="seg-to">To *</Label>
          <Input
            id="seg-to"
            placeholder="e.g., Pune Railway Station"
            value={draft.to}
            onChange={(e) =>
              setDraft({
                ...draft,
                to: e.target.value,
                toCoords: undefined,
                pathCoords: undefined,
              })
            }
          />
        </div>
      </div>

      {/* Phase 2 Auto-Estimate Distance & Time */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={estimating}
            onClick={handleAutoEstimateRoute}
          >
            <Route className="h-3.5 w-3.5 text-[#C6FF3D]" />
            {estimating
              ? "Calculating distance & time..."
              : "Estimate Distance & Time"}
          </Button>
          {draft.distanceKm && (
            <span className="text-xs text-[#9A9AA3]">
              {draft.distanceKm} km · {draft.durationMins} mins
            </span>
          )}
        </div>

        {routeHint && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C6FF3D]/30 bg-[#C6FF3D]/8 px-3.5 py-2.5 text-xs">
            <span className="text-[#F4F4EF]">
              {routeHint.fareGuidanceNote}
              {routeHint.isApproximateFallback ? " (offline math fallback)" : ""}
            </span>
            {currency === "INR" && (
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    estimatedFare: String(routeHint.suggestedFareInr),
                    priceSource: "provider_estimate",
                  }))
                }
                className="font-semibold text-[#C6FF3D] hover:underline cursor-pointer"
              >
                Use {formatCurrency(routeHint.suggestedFareInr, currency)}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Mode Selector */}
      <div className="flex flex-col gap-1.5">
        <Label>Transport Type</Label>
        <div className="flex flex-wrap gap-1.5">
          {TRANSPORT_MODES.map((m) => {
            const Icon = m.icon;
            const active = draft.mode === m.value;
            return (
              <button
                key={m.value}
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    mode: m.value,
                    estimatedFare:
                      m.value === "walking" ? "0" : draft.estimatedFare,
                  })
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B0B0D]"
                    : "border-[#26262C] bg-[#0B0B0D] text-[#9A9AA3] hover:text-[#F4F4EF]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="seg-fare">Est. Fare ({symbol}) *</Label>
          <Input
            id="seg-fare"
            type="number"
            min={0}
            placeholder="0"
            value={draft.estimatedFare}
            onChange={(e) =>
              setDraft({ ...draft, estimatedFare: e.target.value })
            }
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="seg-dur">Travel Time (mins)</Label>
          <Input
            id="seg-dur"
            type="number"
            min={0}
            value={draft.durationMins}
            onChange={(e) =>
              setDraft({ ...draft, durationMins: e.target.value })
            }
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowAdvanced((prev) => !prev)}
        className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#9A9AA3] hover:text-[#F4F4EF] cursor-pointer"
      >
        <ChevronDown
          className={`h-4 w-4 transition-transform ${
            showAdvanced ? "rotate-180" : ""
          }`}
        />
        {showAdvanced
          ? "Hide extra timing & notes"
          : "More details (optional): times, waiting, distance, notes"}
      </button>

      {showAdvanced && (
        <div className="flex flex-col gap-3 border-t border-[#26262C] pt-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="seg-actual">Actual Fare ({symbol})</Label>
              <Input
                id="seg-actual"
                type="number"
                min={0}
                placeholder="Optional"
                value={draft.actualFare}
                onChange={(e) =>
                  setDraft({ ...draft, actualFare: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="seg-wait">Wait / Transfer (mins)</Label>
              <Input
                id="seg-wait"
                type="number"
                min={0}
                value={draft.waitingMins}
                onChange={(e) =>
                  setDraft({ ...draft, waitingMins: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="seg-dist">Distance (km)</Label>
              <Input
                id="seg-dist"
                type="number"
                min={0}
                step="0.1"
                placeholder="Optional"
                value={draft.distanceKm}
                onChange={(e) =>
                  setDraft({ ...draft, distanceKm: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="seg-dep">Departure</Label>
              <Input
                id="seg-dep"
                type="time"
                value={draft.departureTime}
                onChange={(e) =>
                  setDraft({ ...draft, departureTime: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="seg-arr">Arrival</Label>
              <Input
                id="seg-arr"
                type="time"
                value={draft.arrivalTime}
                onChange={(e) =>
                  setDraft({ ...draft, arrivalTime: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="seg-source">Amount Label</Label>
              <select
                id="seg-source"
                value={draft.priceSource}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    priceSource: e.target.value as PriceSource,
                  })
                }
                className="h-11 rounded-xl border border-[#26262C] bg-[#0B0B0D] px-3 text-sm text-[#F4F4EF] focus-visible:border-[#C6FF3D] focus-visible:outline-none"
              >
                <option value="user_entered">User entered</option>
                <option value="provider_estimate">Typical estimate</option>
                <option value="verified_price">Verified price</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="seg-notes">Notes (optional)</Label>
            <Input
              id="seg-notes"
              placeholder="e.g., Platform 4, or share auto with friends"
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
            />
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          <Check className="h-4 w-4" />
          Save Segment
        </Button>
      </div>
    </form>
  );
}
