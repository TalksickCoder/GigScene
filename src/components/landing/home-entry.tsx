"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { ExampleDashboard } from "@/components/landing/example-dashboard";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works";
import { WelcomeFlow } from "@/components/onboarding/welcome-flow";
import { Navbar } from "@/components/layout/navbar";
import {
  loadUserProfile,
  saveUserProfile,
  subscribeProfileStorage,
} from "@/services/storage/profileStorage";

type EntryMode = "ssr" | "welcome" | "landing";

function getSnapshot(): EntryMode {
  const profile = loadUserProfile();
  return profile.onboardingCompleted ? "landing" : "welcome";
}

function getServerSnapshot(): EntryMode {
  return "ssr";
}

/**
 * Starts first-time visitors on the clean Welcome screen;
 * returning visitors see the calm Landing Page (and can replay Welcome anytime).
 */
export function HomeEntry() {
  const router = useRouter();
  const mode = useSyncExternalStore(
    subscribeProfileStorage,
    getSnapshot,
    getServerSnapshot
  );

  const handleOpenWelcome = () => {
    saveUserProfile({ onboardingCompleted: false });
  };

  if (mode === "ssr") {
    return (
      <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
        <Navbar />
        <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <div className="h-72 animate-pulse rounded-[20px] border border-white/[0.06] bg-[#151519]/60" />
        </main>
      </div>
    );
  }

  if (mode === "welcome") {
    return (
      <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
        <Navbar />
        <main>
          <WelcomeFlow
            onComplete={() => router.push("/plan")}
            onSkipToHome={() => saveUserProfile({ onboardingCompleted: true })}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />
      <main>
        <HeroSection onReplayWelcome={handleOpenWelcome} />
        <ExampleDashboard />
        <HowItWorksSection />
      </main>
      <footer className="border-t border-white/[0.08] py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#9A9AA3] sm:flex-row sm:px-6">
          <span className="font-display font-semibold text-[#F4F4EF]">
            GigScene — Go out. Know your cost.
          </span>
          <span>
            Sample values shown are approximate estimates, not live prices.
          </span>
        </div>
      </footer>
    </div>
  );
}
