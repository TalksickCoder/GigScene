"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  LayoutDashboard,
  Package,
  TrainFront,
  Utensils,
} from "lucide-react";
import { TripDashboard } from "@/components/dashboard/trip-dashboard";
import { BuffersPanel } from "@/components/expenses/buffers-panel";
import {
  ExpenseListPlanner,
  type ExpenseQuickPreset,
  type SubcategoryOption,
} from "@/components/expenses/expense-list-planner";
import { JourneyPlanner } from "@/components/journey/journey-planner";
import { AnimatedCurrency } from "@/components/motion/animated-number";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EXPERIENCE_LABELS } from "@/data/presets";
import { calculateTripSummary, formatCurrency } from "@/engine";
import type { ExpenseItem, Trip } from "@/types/trip";

type WorkspaceTab = "journey" | "food" | "extras" | "dashboard";

const FOOD_SUBCATEGORIES: SubcategoryOption[] = [
  { value: "water", label: "Water" },
  { value: "snacks", label: "Snacks" },
  { value: "drinks", label: "Drinks" },
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "venue_food", label: "Venue Food" },
  { value: "custom", label: "Custom" },
];

const FOOD_PRESETS: ExpenseQuickPreset[] = [
  {
    id: "fp-water",
    label: "Water & hydration",
    subcategory: "water",
    amount: 60,
    isEssential: true,
  },
  {
    id: "fp-snacks",
    label: "Chai / Street snack",
    subcategory: "snacks",
    amount: 100,
    isEssential: true,
  },
  {
    id: "fp-meal",
    label: "Meal outside venue",
    subcategory: "dinner",
    amount: 250,
    isEssential: true,
  },
  {
    id: "fp-venue",
    label: "Venue food & drink",
    subcategory: "venue_food",
    amount: 450,
    isEssential: false,
  },
];

const TICKET_SUBCATEGORIES: SubcategoryOption[] = [
  { value: "ticket", label: "Entry / Pass" },
  { value: "vip", label: "Upgrade / Add-on" },
];

const TICKET_PRESETS: ExpenseQuickPreset[] = [
  {
    id: "tp-ga",
    label: "GA / Standard Pass",
    subcategory: "ticket",
    amount: 1499,
    isEssential: true,
  },
  {
    id: "tp-college",
    label: "College Fest Pass",
    subcategory: "ticket",
    amount: 300,
    isEssential: true,
  },
];

const MISC_SUBCATEGORIES: SubcategoryOption[] = [
  { value: "merchandise", label: "Merchandise" },
  { value: "shopping", label: "Shopping" },
  { value: "parking", label: "Parking" },
  { value: "locker", label: "Locker / Cloakroom" },
  { value: "photography", label: "Photography" },
  { value: "entertainment", label: "Entertainment" },
  { value: "accommodation", label: "Accommodation" },
  { value: "other", label: "Other" },
];

const MISC_PRESETS: ExpenseQuickPreset[] = [
  {
    id: "mp-locker",
    label: "Cloakroom / Locker",
    subcategory: "locker",
    amount: 150,
    isEssential: false,
  },
  {
    id: "mp-parking",
    label: "Two-wheeler / Car Parking",
    subcategory: "parking",
    amount: 100,
    isEssential: true,
  },
  {
    id: "mp-merch",
    label: "Merch / Tee",
    subcategory: "merchandise",
    amount: 800,
    isEssential: false,
  },
];

interface TripWorkspaceProps {
  trip: Trip;
  onUpdateTrip: (updated: Trip) => Promise<void>;
  savedJustNow: boolean;
}

/** Unified workspace for a trip: Journey, Food, and Tickets/Extras/Buffers. */
export function TripWorkspace({
  trip,
  onUpdateTrip,
  savedJustNow,
}: TripWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("journey");
  const summary = useMemo(() => calculateTripSummary(trip), [trip]);
  const isOver = summary.budgetAnalysis.status === "over_budget";

  const handleAddExpense = async (item: ExpenseItem) => {
    await onUpdateTrip({
      ...trip,
      expenses: [...trip.expenses, item],
    });
  };

  const handleUpdateExpense = async (updatedItem: ExpenseItem) => {
    await onUpdateTrip({
      ...trip,
      expenses: trip.expenses.map((item) =>
        item.id === updatedItem.id ? updatedItem : item
      ),
    });
  };

  const handleDeleteExpense = async (id: string) => {
    await onUpdateTrip({
      ...trip,
      expenses: trip.expenses.filter((item) => item.id !== id),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      {/* Top Breadcrumb + Trip Summary Header */}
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
            <Badge variant={isOver ? "coral" : "lime"}>
              {summary.budgetAnalysis.label}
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

      {/* Section Tabs: Journey | Food | Extras & Buffers | Dashboard */}
      <div className="grid grid-cols-2 gap-2 rounded-[20px] border border-[#26262C] bg-[#151519] p-1.5 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveTab("journey")}
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
            activeTab === "journey"
              ? "bg-[#C6FF3D] text-[#0B0B0D]"
              : "text-[#9A9AA3] hover:text-[#F4F4EF]"
          }`}
        >
          <TrainFront className="h-4 w-4 shrink-0" />
          <span>Journey</span>
          <span className="hidden tabular-nums opacity-80 lg:inline">
            ({formatCurrency(summary.totalTransport, trip.currency)})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("food")}
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
            activeTab === "food"
              ? "bg-[#C6FF3D] text-[#0B0B0D]"
              : "text-[#9A9AA3] hover:text-[#F4F4EF]"
          }`}
        >
          <Utensils className="h-4 w-4 shrink-0" />
          <span>Food</span>
          <span className="hidden tabular-nums opacity-80 lg:inline">
            ({formatCurrency(summary.foodTotal, trip.currency)})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("extras")}
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
            activeTab === "extras"
              ? "bg-[#C6FF3D] text-[#0B0B0D]"
              : "text-[#9A9AA3] hover:text-[#F4F4EF]"
          }`}
        >
          <Package className="h-4 w-4 shrink-0" />
          <span>Extras</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
            activeTab === "dashboard"
              ? "bg-[#C6FF3D] text-[#0B0B0D]"
              : "text-[#9A9AA3] hover:text-[#F4F4EF]"
          }`}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          <span>Dashboard</span>
        </button>
      </div>

      {/* Active Workspace Section */}
      {activeTab === "journey" && (
        <JourneyPlanner
          trip={trip}
          onUpdateTrip={onUpdateTrip}
          savedJustNow={savedJustNow}
          embedded
        />
      )}

      {activeTab === "food" && (
        <ExpenseListPlanner
          title="Food & Hydration"
          subtitle="Plan water, street snacks, meals, and venue food. Tap Essential/Optional badges anytime to adjust your Minimum survival budget."
          category="food"
          currency={trip.currency}
          participantCount={trip.participantCount}
          items={trip.expenses}
          subcategories={FOOD_SUBCATEGORIES}
          presets={FOOD_PRESETS}
          allowEssentialToggle
          allowAlreadyPaidToggle={false}
          onAddItem={handleAddExpense}
          onUpdateItem={handleUpdateExpense}
          onDeleteItem={handleDeleteExpense}
        />
      )}

      {activeTab === "extras" && (
        <div className="flex flex-col gap-6">
          <ExpenseListPlanner
            title="Tickets & Entry Passes"
            subtitle="Mark tickets as Already Paid so GigScene separates your total trip cost from cash still needed on event day."
            category="ticket"
            currency={trip.currency}
            participantCount={trip.participantCount}
            items={trip.expenses}
            subcategories={TICKET_SUBCATEGORIES}
            presets={TICKET_PRESETS}
            allowEssentialToggle={false}
            allowAlreadyPaidToggle
            onAddItem={handleAddExpense}
            onUpdateItem={handleUpdateExpense}
            onDeleteItem={handleDeleteExpense}
          />

          <ExpenseListPlanner
            title="Miscellaneous Extras"
            subtitle="Merchandise, lockers, parking, shopping, or accommodation."
            category="misc"
            currency={trip.currency}
            participantCount={trip.participantCount}
            items={trip.expenses}
            subcategories={MISC_SUBCATEGORIES}
            presets={MISC_PRESETS}
            allowEssentialToggle
            allowAlreadyPaidToggle
            onAddItem={handleAddExpense}
            onUpdateItem={handleUpdateExpense}
            onDeleteItem={handleDeleteExpense}
          />

          <BuffersPanel
            currency={trip.currency}
            impulseBuffer={trip.impulseBuffer}
            emergencyReserve={trip.emergencyReserve}
            onChangeImpulse={(amount) =>
              onUpdateTrip({ ...trip, impulseBuffer: amount })
            }
            onChangeEmergency={(amount) =>
              onUpdateTrip({ ...trip, emergencyReserve: amount })
            }
          />
        </div>
      )}

      {activeTab === "dashboard" && (
        <TripDashboard
          trip={trip}
          onUpdateTrip={onUpdateTrip}
          onJumpToTab={(tab) => setActiveTab(tab)}
        />
      )}

      {/* Sticky mobile total bar */}
      <div className="sticky bottom-3 z-30 flex items-center justify-between rounded-2xl border border-[#26262C] bg-[#151519]/95 px-4 py-3 shadow-lg backdrop-blur-md sm:hidden">
        <div>
          <p className="text-[11px] text-[#9A9AA3]">
            Cash still needed:{" "}
            {formatCurrency(summary.cashNeededOnTrip, trip.currency)}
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
    </div>
  );
}
