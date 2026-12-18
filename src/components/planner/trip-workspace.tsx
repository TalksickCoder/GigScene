"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  LayoutDashboard,
  Package,
  Pencil,
  TrainFront,
  Utensils,
  X,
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
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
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
  const [editingMeta, setEditingMeta] = useState(false);
  const [draftName, setDraftName] = useState(trip.name);
  const [draftStart, setDraftStart] = useState(trip.startLocation);
  const [draftVenue, setDraftVenue] = useState(trip.venueName);
  const [draftDate, setDraftDate] = useState(trip.tripDate);
  const [draftBudget, setDraftBudget] = useState(String(trip.budgetLimit));

  const summary = useMemo(() => calculateTripSummary(trip), [trip]);
  const isOver = summary.budgetAnalysis.status === "over_budget";

  const openMetaEditor = () => {
    setDraftName(trip.name);
    setDraftStart(trip.startLocation);
    setDraftVenue(trip.venueName);
    setDraftDate(trip.tripDate);
    setDraftBudget(String(trip.budgetLimit));
    setEditingMeta(true);
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim() || !draftStart.trim() || !draftVenue.trim()) return;
    await onUpdateTrip({
      ...trip,
      name: draftName.trim(),
      startLocation: draftStart.trim(),
      venueName: draftVenue.trim(),
      tripDate: draftDate || trip.tripDate,
      budgetLimit: Math.max(0, Number(draftBudget) || 0),
    });
    setEditingMeta(false);
  };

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
          <CardContent className="flex flex-col gap-4 p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    {trip.name}
                  </h1>
                  <button
                    type="button"
                    onClick={() =>
                      editingMeta ? setEditingMeta(false) : openMetaEditor()
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#0B0B0D]/70 px-2.5 py-1 text-[11px] text-[#9A9AA3] transition-colors hover:border-[#C6FF3D] hover:text-[#C6FF3D] cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit Info
                  </button>
                </div>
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
            </div>

            {editingMeta && (
              <form
                onSubmit={handleSaveMeta}
                className="grid gap-3 border-t border-[#26262C] pt-4 sm:grid-cols-2 lg:grid-cols-5"
              >
                <div className="flex flex-col gap-1">
                  <Label htmlFor="edit-trip-name">Trip Name</Label>
                  <Input
                    id="edit-trip-name"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="edit-trip-start">Start</Label>
                  <Input
                    id="edit-trip-start"
                    value={draftStart}
                    onChange={(e) => setDraftStart(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="edit-trip-venue">Venue</Label>
                  <Input
                    id="edit-trip-venue"
                    value={draftVenue}
                    onChange={(e) => setDraftVenue(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="edit-trip-date">Date</Label>
                  <Input
                    id="edit-trip-date"
                    type="date"
                    value={draftDate}
                    onChange={(e) => setDraftDate(e.target.value)}
                  />
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex flex-1 flex-col gap-1">
                    <Label htmlFor="edit-trip-budget">Budget</Label>
                    <Input
                      id="edit-trip-budget"
                      type="number"
                      min={0}
                      value={draftBudget}
                      onChange={(e) => setDraftBudget(e.target.value)}
                    />
                  </div>
                  <Button type="submit" size="md">
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="md"
                    variant="secondary"
                    onClick={() => setEditingMeta(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Section Tabs: Journey | Food | Extras & Buffers | Dashboard */}
      <div className="grid grid-cols-2 gap-2 rounded-[20px] border border-white/[0.08] bg-[#151519]/75 p-1.5 backdrop-blur-md sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveTab("journey")}
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 sm:text-sm cursor-pointer ${
            activeTab === "journey"
              ? "bg-[#C6FF3D] text-[#0B0B0D] shadow-[0_0_20px_rgba(198,255,61,0.18)]"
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
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 sm:text-sm cursor-pointer ${
            activeTab === "food"
              ? "bg-[#C6FF3D] text-[#0B0B0D] shadow-[0_0_20px_rgba(198,255,61,0.18)]"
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
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 sm:text-sm cursor-pointer ${
            activeTab === "extras"
              ? "bg-[#C6FF3D] text-[#0B0B0D] shadow-[0_0_20px_rgba(198,255,61,0.18)]"
              : "text-[#9A9AA3] hover:text-[#F4F4EF]"
          }`}
        >
          <Package className="h-4 w-4 shrink-0" />
          <span>Extras</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 sm:text-sm cursor-pointer ${
            activeTab === "dashboard"
              ? "bg-[#C6FF3D] text-[#0B0B0D] shadow-[0_0_20px_rgba(198,255,61,0.18)]"
              : "text-[#9A9AA3] hover:text-[#F4F4EF]"
          }`}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          <span>Dashboard</span>
        </button>
      </div>

      {/* Smooth Animated Workspace Section */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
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
        </motion.div>
      </AnimatePresence>

      {/* Sticky mobile total bar */}
      <div className="sticky bottom-3 z-30 flex items-center justify-between rounded-2xl border border-white/[0.1] bg-[#151519]/80 px-4 py-3 shadow-lg backdrop-blur-xl sm:hidden">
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
