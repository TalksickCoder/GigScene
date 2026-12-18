"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buildStarterPlan } from "@/data/starterTemplates";
import { formatCurrency } from "@/engine";
import { storageProvider } from "@/services/storage/localStorageProvider";
import { loadUserProfile } from "@/services/storage/profileStorage";
import type { ExperienceType, Trip } from "@/types/trip";
import {
  EXPERIENCE_OPTIONS,
  ExperienceSelector,
  type ExperienceOption,
} from "./experience-selector";
import {
  TripDetailsForm,
  type TripDetailsValues,
} from "./trip-details-form";

function getDefaultFutureDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

/** Step 4 Trip Setup Wizard: Experience selection + Trip details -> saved to localStorage. */
export function TripSetupWizard() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [selectedExp, setSelectedExp] = useState<ExperienceOption>(() => {
    const profile = loadUserProfile();
    return (
      EXPERIENCE_OPTIONS.find((o) => o.type === profile.favoriteExperience) ??
      EXPERIENCE_OPTIONS[0]
    );
  });
  const [details, setDetails] = useState<TripDetailsValues>(() => {
    const profile = loadUserProfile();
    return {
      name: "",
      startLocation: profile.homeLocation || "",
      venueName: "",
      venueLocation: "",
      tripDate: "",
      arrivalTime: "17:00",
      returnTime: "23:00",
      participantCount: 1,
      budgetLimit: profile.typicalBudget || 3000,
      currency: profile.defaultCurrency || "INR",
      ticketAmount: 0,
      ticketAlreadyPaid: false,
      useStarterPlan: true,
    };
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSelectExperience = (option: ExperienceOption) => {
    setSelectedExp(option);
  };

  const goToStep = (next: 1 | 2) => {
    if (next === 2 && !details.tripDate) {
      setDetails((prev) => ({ ...prev, tripDate: getDefaultFutureDate() }));
    }
    setDirection(next > step ? 1 : -1);
    setError(null);
    setStep(next);
  };

  const handleSaveTrip = async () => {
    if (!details.name.trim()) {
      setError("Please enter an experience name (e.g., Coldplay Mumbai).");
      return;
    }
    if (!details.startLocation.trim()) {
      setError("Please enter your starting point or use your location.");
      return;
    }
    if (!details.venueName.trim()) {
      setError("Please enter your destination or venue name.");
      return;
    }

    setSaving(true);
    setError(null);

    const now = new Date().toISOString();
    const id = `trip-${Date.now()}`;
    const participants = Array.from(
      { length: Math.max(1, details.participantCount) },
      (_, idx) => ({
        id: `p-${idx + 1}`,
        name: idx === 0 ? "You" : `Friend ${idx}`,
        isOwner: idx === 0,
      })
    );

    const starter = details.useStarterPlan
      ? buildStarterPlan({
          startLocation: details.startLocation.trim(),
          venueName: details.venueName.trim(),
          experienceType: selectedExp.type as ExperienceType,
          participantCount: Math.max(1, details.participantCount),
          returnTime: details.returnTime || undefined,
        })
      : { segments: [], expenses: [] };

    const ticketExpense =
      details.ticketAmount > 0
        ? [
            {
              id: `exp-ticket-${Date.now()}`,
              category: "ticket" as const,
              subcategory: "ticket",
              description: `${selectedExp.label} Ticket / Entry`,
              estimatedAmount: details.ticketAmount,
              isEssential: true,
              alreadyPaid: details.ticketAlreadyPaid,
              priceSource: "user_entered" as const,
              splitType: (details.participantCount > 1
                ? "equal"
                : "individual") as "equal" | "individual",
            },
          ]
        : [];

    const newTrip: Trip = {
      id,
      name: details.name.trim(),
      experienceType: selectedExp.type as ExperienceType,
      startLocation: details.startLocation.trim(),
      venueName: details.venueName.trim(),
      venueLocation: details.venueLocation.trim() || details.venueName.trim(),
      tripDate: details.tripDate,
      arrivalTime: details.arrivalTime || undefined,
      returnTime: details.returnTime || undefined,
      participantCount: Math.max(1, details.participantCount),
      participants,
      budgetLimit: Math.max(0, details.budgetLimit),
      currency: details.currency,
      activeOutboundAlternative: "balanced",
      activeReturnAlternative: "balanced",
      segments: starter.segments,
      expenses: [...ticketExpense, ...starter.expenses],
      impulseBuffer: selectedExp.defaultImpulse,
      emergencyReserve: selectedExp.defaultEmergency,
      status: "planning",
      isSample: false,
      createdAt: now,
      updatedAt: now,
    };

    await storageProvider.saveTrip(newTrip);
    router.push(`/trips/${encodeURIComponent(newTrip.id)}`);
  };

  const progressPct = step === 1 ? 50 : 100;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
      {/* Header + Animated Progress Bar */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="lime">
            <Sparkles className="h-3.5 w-3.5" />
            Step {step} of 2 · Trip Setup
          </Badge>
          <span className="text-xs text-[#9A9AA3]">
            {step === 1
              ? "Pick what you're planning"
              : `${selectedExp.label} · Fill in trip basics`}
          </span>
        </div>

        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
          {step === 1
            ? "What experience are you planning?"
            : "Set your route basics & target budget"}
        </h1>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[#26262C]">
          <motion.div
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="h-full rounded-full bg-[#C6FF3D]"
          />
        </div>
      </div>

      {/* Sliding Step Content */}
      <AnimatePresence mode="wait" initial={false}>
        {step === 1 ? (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 24 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="flex flex-col gap-6"
          >
            <ExperienceSelector
              selected={selectedExp.type}
              onSelect={handleSelectExperience}
            />

            <div className="flex items-center justify-end">
              <Button size="lg" onClick={() => goToStep(2)}>
                Continue with {selectedExp.label}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 24 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="flex flex-col gap-6"
          >
            <TripDetailsForm
              values={details}
              onChange={(patch) => setDetails((prev) => ({ ...prev, ...patch }))}
              errorMessage={error}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => goToStep(1)}
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>

              <Button
                type="button"
                size="lg"
                disabled={saving}
                onClick={handleSaveTrip}
              >
                <Check className="h-4 w-4" />
                {saving ? "Saving Trip..." : "Save Trip & Continue"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Mobile Summary Bar */}
      <div className="sticky bottom-3 z-30 flex items-center justify-between rounded-2xl border border-white/[0.1] bg-[#151519]/80 px-4 py-3 shadow-lg backdrop-blur-xl sm:hidden">
        <div>
          <p className="text-[11px] text-[#9A9AA3]">
            {selectedExp.label} · Target Budget
          </p>
          <p className="font-display tabular-nums text-lg font-bold text-[#C6FF3D]">
            {formatCurrency(details.budgetLimit, details.currency)}
          </p>
        </div>
        <Badge variant="neutral">{details.participantCount} person(s)</Badge>
      </div>
    </div>
  );
}
