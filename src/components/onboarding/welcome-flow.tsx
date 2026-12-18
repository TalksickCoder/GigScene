"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  CalendarClock,
  Check,
  Compass,
  LocateFixed,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Utensils,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { formatCurrency } from "@/engine";
import { detectReadableLocation } from "@/services/location/reverseGeocode";
import {
  loadUserProfile,
  saveUserProfile,
} from "@/services/storage/profileStorage";
import type { CurrencyCode, ExperienceType } from "@/types/trip";

const TOUR_STEPS = [
  {
    id: "routes",
    icon: TrainFront,
    title: "Door-to-Door Routes (Not Just Tickets)",
    detail:
      "Compare Cheapest, Balanced, and Most Convenient legs — auto, bus, local train, metro, or cab — or start with 1-click starter estimates.",
    highlight: "Outbound ₹250 vs ₹900",
  },
  {
    id: "return",
    icon: ArrowLeftRight,
    title: "Separate Safe Return Planner",
    detail:
      "Midnight rides cost more than afternoon trains. Plan your return separately and get late-night safety reminders before heading out.",
    highlight: "Late-night surge aware",
  },
  {
    id: "food",
    icon: Utensils,
    title: "Food, Buffers & Zero Guilt",
    detail:
      "Tag food as Essential or Optional, set a guilt-free Impulse Buffer, and keep a protected Emergency Reserve.",
    highlight: "Min vs Expected vs Max",
  },
  {
    id: "savings",
    icon: CalendarClock,
    title: "Weekly Savings & Group Split",
    detail:
      "See how much to put aside each week until event day (skipping tickets you already paid for) and split fairly with friends.",
    highlight: "Save ₹650 / week",
  },
];

const QUICK_EXPERIENCES: { value: ExperienceType; label: string }[] = [
  { value: "concert", label: "Concert" },
  { value: "festival", label: "Festival" },
  { value: "college_event", label: "College Fest" },
  { value: "road_trip", label: "Road Trip" },
  { value: "movie", label: "Movie" },
  { value: "food_outing", label: "Food Outing" },
];

const BUDGET_CHIPS = [1500, 3000, 5000, 8000];
const CURRENCIES: CurrencyCode[] = ["INR", "USD", "EUR", "GBP"];

interface WelcomeFlowProps {
  onComplete?: () => void;
  onSkipToHome?: () => void;
}

/** Neat 3-step Welcome + Interactive Walkthrough + Default Preferences onboarding flow. */
export function WelcomeFlow({ onComplete, onSkipToHome }: WelcomeFlowProps = {}) {
  const router = useRouter();
  const [slide, setSlide] = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [activeTourIndex, setActiveTourIndex] = useState(0);

  const [initialProfile] = useState(() => loadUserProfile());
  const [name, setName] = useState(initialProfile.name);
  const [homeLocation, setHomeLocation] = useState(initialProfile.homeLocation);
  const [currency, setCurrency] = useState<CurrencyCode>(
    initialProfile.defaultCurrency
  );
  const [typicalBudget, setTypicalBudget] = useState<number>(
    initialProfile.typicalBudget || 3000
  );
  const [favoriteExperience, setFavoriteExperience] = useState<ExperienceType>(
    initialProfile.favoriteExperience || "concert"
  );
  const [locLoading, setLocLoading] = useState(false);
  const [locStatus, setLocStatus] = useState<string | null>(null);

  const goTo = (next: 1 | 2 | 3) => {
    setDirection(next > slide ? 1 : -1);
    setSlide(next);
  };

  const handleDetectHome = async () => {
    setLocLoading(true);
    setLocStatus("Looking up your neighborhood name...");
    const res = await detectReadableLocation();
    if (res.ok) {
      setHomeLocation(res.label);
      setLocStatus(`Found "${res.label}" — edit anytime.`);
    } else {
      setLocStatus(res.message);
    }
    setLocLoading(false);
  };

  const handleFinish = () => {
    saveUserProfile({
      name: name.trim(),
      homeLocation: homeLocation.trim(),
      defaultCurrency: currency,
      typicalBudget: Math.max(0, typicalBudget),
      favoriteExperience,
      onboardingCompleted: true,
    });
    if (onComplete) {
      onComplete();
    } else {
      router.push("/plan");
    }
  };

  const handleSkip = () => {
    saveUserProfile({ onboardingCompleted: true });
    if (onSkipToHome) {
      onSkipToHome();
    } else {
      router.push("/trips");
    }
  };

  const activeTour = TOUR_STEPS[activeTourIndex];
  const ActiveTourIcon = activeTour.icon;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
      {/* Progress Header */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="lime">
            <Sparkles className="h-3.5 w-3.5" />
            Welcome Walkthrough · Step {slide} of 3
          </Badge>
          <div className="flex items-center gap-4 text-xs">
            <Link
              href="/login"
              className="text-[#9A9AA3] transition-colors hover:text-[#F4F4EF]"
            >
              Sign in
            </Link>
            <button
              type="button"
              onClick={handleSkip}
              className="text-[#C6FF3D] hover:underline cursor-pointer"
            >
              Skip to Home
            </button>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[#26262C]">
          <motion.div
            initial={false}
            animate={{ width: `${(slide / 3) * 100}%` }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-[#C6FF3D]"
          />
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {slide === 1 && (
          <motion.div
            key="welcome-slide-1"
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 24 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card className="p-6 sm:p-8">
              <CardContent className="flex flex-col gap-6 p-0">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C6FF3D] text-[#0B0B0D] shadow-[0_0_24px_rgba(198,255,61,0.22)]">
                    <Compass className="h-6 w-6" strokeWidth={2.2} />
                  </span>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#C6FF3D]">
                      Welcome to GigScene
                    </p>
                    <h1 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
                      Know the real cost before you leave home.
                    </h1>
                  </div>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-[#9A9AA3] sm:text-base">
                  A ₹1,500 concert ticket often turns into a ₹4,000 night once
                  you add autos, trains, food, merch, and a late-night cab back.
                  GigScene prices the entire door-to-door experience in under a
                  minute — with zero banking-app jargon.
                </p>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/[0.07] bg-[#0B0B0D]/80 p-4">
                    <p className="text-xs text-[#9A9AA3]">No Account Needed</p>
                    <p className="mt-1 font-display text-base font-semibold text-[#F4F4EF]">
                      Instant local planning
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.07] bg-[#0B0B0D]/80 p-4">
                    <p className="text-xs text-[#9A9AA3]">Low Effort</p>
                    <p className="mt-1 font-display text-base font-semibold text-[#F4F4EF]">
                      1-click starter estimates
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.07] bg-[#0B0B0D]/80 p-4">
                    <p className="text-xs text-[#9A9AA3]">Safe Return First</p>
                    <p className="mt-1 font-display text-base font-semibold text-[#F4F4EF]">
                      Separate ride-home check
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Link href="/login">
                    <Button variant="secondary">Sign in / Local Profile</Button>
                  </Link>
                  <Button size="lg" onClick={() => goTo(2)}>
                    Take the 30-sec Tour
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {slide === 2 && (
          <motion.div
            key="welcome-slide-2"
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 24 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card className="p-6 sm:p-8">
              <CardContent className="flex flex-col gap-6 p-0">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    How GigScene works in 4 quick parts
                  </h2>
                  <p className="mt-1 text-sm text-[#9A9AA3]">
                    Tap each step below to preview how your budget comes
                    together.
                  </p>
                </div>

                {/* Interactive Tour Selector */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {TOUR_STEPS.map((item, idx) => {
                    const Icon = item.icon;
                    const active = idx === activeTourIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTourIndex(idx)}
                        className={`flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                          active
                            ? "border-[#C6FF3D] bg-[#C6FF3D]/12"
                            : "border-white/[0.08] bg-[#0B0B0D]/70 hover:border-white/[0.18]"
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 ${
                            active ? "text-[#C6FF3D]" : "text-[#9A9AA3]"
                          }`}
                        />
                        <span className="font-display text-xs font-semibold text-[#F4F4EF]">
                          {idx + 1}. {item.title.split(" (")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Tour Spotlight */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTour.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0B0B0D]/80 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C6FF3D]/15 text-[#C6FF3D]">
                        <ActiveTourIcon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-[#F4F4EF]">
                          {activeTour.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[#9A9AA3]">
                          {activeTour.detail}
                        </p>
                      </div>
                    </div>
                    <Badge variant="lime" className="w-fit shrink-0">
                      {activeTour.highlight}
                    </Badge>
                  </motion.div>
                </AnimatePresence>

                <div className="flex items-center justify-between pt-2">
                  <Button variant="secondary" onClick={() => goTo(1)}>
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button size="lg" onClick={() => goTo(3)}>
                    Set Your Defaults
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {slide === 3 && (
          <motion.div
            key="welcome-slide-3"
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 24 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card className="p-6 sm:p-8">
              <CardContent className="flex flex-col gap-5 p-0">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    Personalize your starting defaults
                  </h2>
                  <p className="mt-1 text-sm text-[#9A9AA3]">
                    Optional — saves locally on your device so new trips
                    pre-fill your starting area and budget automatically.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="onboard-name">Your Name (optional)</Label>
                    <Input
                      id="onboard-name"
                      placeholder="e.g., Aryan"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="onboard-home">
                        Usual Starting Area
                      </Label>
                      <button
                        type="button"
                        onClick={handleDetectHome}
                        disabled={locLoading}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#C6FF3D] hover:underline disabled:opacity-50 cursor-pointer"
                      >
                        <LocateFixed className="h-3.5 w-3.5" />
                        {locLoading ? "Detecting..." : "Use my location"}
                      </button>
                    </div>
                    <Input
                      id="onboard-home"
                      placeholder="e.g., Wakad, Pune"
                      value={homeLocation}
                      onChange={(e) => setHomeLocation(e.target.value)}
                    />
                    {locStatus && (
                      <p className="text-[11px] text-[#9A9AA3]">{locStatus}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label>What do you go out for most?</Label>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_EXPERIENCES.map((exp) => (
                      <button
                        key={exp.value}
                        type="button"
                        onClick={() => setFavoriteExperience(exp.value)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          favoriteExperience === exp.value
                            ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B0B0D]"
                            : "border-white/[0.1] bg-[#0B0B0D] text-[#9A9AA3] hover:text-[#F4F4EF]"
                        }`}
                      >
                        {exp.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label>Default Currency</Label>
                    <div className="flex gap-2">
                      {CURRENCIES.map((c) => (
                        <Button
                          key={c}
                          type="button"
                          size="sm"
                          variant={currency === c ? "primary" : "secondary"}
                          onClick={() => setCurrency(c)}
                          className="flex-1"
                        >
                          {c}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label>Typical Outing Budget</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {BUDGET_CHIPS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setTypicalBudget(amt)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            typicalBudget === amt
                              ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B0B0D]"
                              : "border-white/[0.1] bg-[#0B0B0D] text-[#9A9AA3] hover:text-[#F4F4EF]"
                          }`}
                        >
                          {formatCurrency(amt, currency)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0B0B0D]/60 px-3.5 py-2.5 text-xs text-[#9A9AA3]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#C6FF3D]" />
                  <span>
                    Saved privately in your browser storage. You can update or
                    delete your data anytime.
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button variant="secondary" onClick={() => goTo(2)}>
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button size="lg" onClick={handleFinish}>
                    <Check className="h-4 w-4" />
                    Save &amp; Plan First Trip
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
