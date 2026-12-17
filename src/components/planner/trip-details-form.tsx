"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  LocateFixed,
  Sparkles,
  Ticket,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { getCurrencySymbol } from "@/engine";
import type { CurrencyCode } from "@/types/trip";

export interface TripDetailsValues {
  name: string;
  startLocation: string;
  venueName: string;
  venueLocation: string;
  tripDate: string;
  arrivalTime: string;
  returnTime: string;
  participantCount: number;
  budgetLimit: number;
  currency: CurrencyCode;
  ticketAmount: number;
  ticketAlreadyPaid: boolean;
  useStarterPlan: boolean;
}

interface TripDetailsFormProps {
  values: TripDetailsValues;
  onChange: (patch: Partial<TripDetailsValues>) => void;
  errorMessage?: string | null;
}

function isLateNight(hhmm: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(hhmm)) return false;
  const hour = Number(hhmm.split(":")[0]);
  return hour >= 23 || hour < 5;
}

const CURRENCIES: CurrencyCode[] = ["INR", "USD", "EUR", "GBP"];

/** Step 2 form: Trip name, start/venue, schedule, group size, budget, and optional location permission. */
export function TripDetailsForm({
  values,
  onChange,
  errorMessage,
}: TripDetailsFormProps) {
  const [locStatus, setLocStatus] = useState<string | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  const handleUseMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocStatus("Location is not supported in this browser. Please type manually.");
      return;
    }

    setLocLoading(true);
    setLocStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        onChange({ startLocation: `Current location (${lat}, ${lng})` });
        setLocStatus("Coordinates captured. You can rename this to your neighborhood anytime.");
        setLocLoading(false);
      },
      () => {
        setLocStatus("Location access declined or unavailable — manual entry works great.");
        setLocLoading(false);
      },
      { timeout: 8000 }
    );
  };

  const lateReturn = isLateNight(values.returnTime);
  const symbol = getCurrencySymbol(values.currency);

  return (
    <div className="flex flex-col gap-5 rounded-[20px] border border-[#26262C] bg-[#151519] p-5 sm:p-6">
      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FF6B5E]/40 bg-[#FF6B5E]/10 px-4 py-3 text-sm text-[#FF6B5E]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="trip-name">Experience Name *</Label>
          <Input
            id="trip-name"
            placeholder="e.g., Coldplay Mumbai or Wakad → Indie Gig"
            value={values.name}
            onChange={(e) => onChange({ name: e.target.value })}
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="start-location">Starting Point (Doorstep) *</Label>
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locLoading}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C6FF3D] hover:underline disabled:opacity-50 cursor-pointer"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              {locLoading ? "Locating..." : "Use my location"}
            </button>
          </div>
          <Input
            id="start-location"
            placeholder="e.g., Wakad, Pune or Hostel Gate 2"
            value={values.startLocation}
            onChange={(e) => onChange({ startLocation: e.target.value })}
          />
          {locStatus && (
            <p className="text-[11px] text-[#9A9AA3]">{locStatus}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="venue-name">Venue / Destination *</Label>
          <Input
            id="venue-name"
            placeholder="e.g., Mahalaxmi Racecourse, Mumbai"
            value={values.venueName}
            onChange={(e) => onChange({ venueName: e.target.value })}
          />
        </div>
      </div>

      {/* Essential Budget & People */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="budget-limit">Target Budget ({symbol}) *</Label>
          <Input
            id="budget-limit"
            type="number"
            min={0}
            step={100}
            value={values.budgetLimit}
            onChange={(e) =>
              onChange({
                budgetLimit: Math.max(0, Number(e.target.value) || 0),
              })
            }
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="participant-count">People (Group Size)</Label>
          <Input
            id="participant-count"
            type="number"
            min={1}
            max={50}
            value={values.participantCount}
            onChange={(e) =>
              onChange({
                participantCount: Math.max(1, Number(e.target.value) || 1),
              })
            }
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="trip-date">Date</Label>
          <Input
            id="trip-date"
            type="date"
            value={values.tripDate}
            onChange={(e) => onChange({ tripDate: e.target.value })}
          />
        </div>
      </div>

      {/* Starter Estimate Mode Toggle */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-[#26262C] bg-[#0B0B0D]/80 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#F4F4EF]">
            <Sparkles className="h-3.5 w-3.5 text-[#C6FF3D]" />
            How should we start your plan?
          </span>
          <Badge variant="lime">Recommended</Badge>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onChange({ useStarterPlan: true })}
            className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
              values.useStarterPlan
                ? "border-[#C6FF3D] bg-[#C6FF3D]/10"
                : "border-[#26262C] bg-[#151519] hover:border-[#3A3A44]"
            }`}
          >
            <p className="text-xs font-semibold text-[#F4F4EF]">
              Auto-fill Starter Estimates
            </p>
            <p className="mt-0.5 text-[11px] text-[#9A9AA3]">
              Pre-fills realistic auto/bus/train/cab & food estimates so you
              only tweak what&apos;s different.
            </p>
          </button>
          <button
            type="button"
            onClick={() => onChange({ useStarterPlan: false })}
            className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
              !values.useStarterPlan
                ? "border-[#C6FF3D] bg-[#C6FF3D]/10"
                : "border-[#26262C] bg-[#151519] hover:border-[#3A3A44]"
            }`}
          >
            <p className="text-xs font-semibold text-[#F4F4EF]">Start Blank</p>
            <p className="mt-0.5 text-[11px] text-[#9A9AA3]">
              Empty planner if you already know every exact leg and cost.
            </p>
          </button>
        </div>
      </div>

      {/* Collapsible Extra Details */}
      <button
        type="button"
        onClick={() => setShowMoreOptions((prev) => !prev)}
        className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#9A9AA3] hover:text-[#F4F4EF] cursor-pointer"
      >
        <ChevronDown
          className={`h-4 w-4 transition-transform ${
            showMoreOptions ? "rotate-180" : ""
          }`}
        />
        {showMoreOptions
          ? "Hide optional ticket, times & currency"
          : "Optional: Add ticket price, times, or change currency"}
      </button>

      {showMoreOptions && (
        <div className="flex flex-col gap-4 border-t border-[#26262C] pt-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="venue-location">City / Area</Label>
              <Input
                id="venue-location"
                placeholder="e.g., Mumbai"
                value={values.venueLocation}
                onChange={(e) => onChange({ venueLocation: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="arrival-time">Reach By</Label>
              <Input
                id="arrival-time"
                type="time"
                value={values.arrivalTime}
                onChange={(e) => onChange({ arrivalTime: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="return-time">Return Start</Label>
              <Input
                id="return-time"
                type="time"
                value={values.returnTime}
                onChange={(e) => onChange({ returnTime: e.target.value })}
              />
            </div>
          </div>

          {lateReturn && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#C6FF3D]/30 bg-[#C6FF3D]/8 px-4 py-3 text-xs text-[#F4F4EF]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF3D]" />
              <span>
                Late-night finish ({values.returnTime}): we&apos;ll remind you
                to allow surge margin for your ride home.
              </span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>Currency</Label>
              <div className="flex gap-1.5">
                {CURRENCIES.map((cur) => (
                  <Button
                    key={cur}
                    type="button"
                    size="sm"
                    variant={values.currency === cur ? "primary" : "secondary"}
                    onClick={() => onChange({ currency: cur })}
                    className="flex-1 px-2"
                  >
                    {cur}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex items-end gap-2">
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor="ticket-amount">
                  Ticket / Entry Pass ({symbol})
                </Label>
                <Input
                  id="ticket-amount"
                  type="number"
                  min={0}
                  step={50}
                  placeholder="0"
                  value={values.ticketAmount || ""}
                  onChange={(e) =>
                    onChange({
                      ticketAmount: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
              </div>
              <Button
                type="button"
                size="md"
                variant={values.ticketAlreadyPaid ? "primary" : "secondary"}
                onClick={() =>
                  onChange({ ticketAlreadyPaid: !values.ticketAlreadyPaid })
                }
              >
                <Ticket className="h-4 w-4" />
                {values.ticketAlreadyPaid ? "Paid" : "Unpaid"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
