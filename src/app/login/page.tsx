"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  ShieldCheck,
  Trash2,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import {
  clearAllLocalData,
  loadUserProfile,
  saveUserProfile,
} from "@/services/storage/profileStorage";

export default function LoginPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(() => loadUserProfile());
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [error, setError] = useState<string | null>(null);
  const [cleared, setCleared] = useState(false);

  const handleLocalSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name to personalize your planner.");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address (or leave it blank).");
      return;
    }

    setError(null);
    const updated = saveUserProfile({
      name: name.trim(),
      email: email.trim(),
      mode: "local_account",
    });
    setProfile(updated);
    router.push(updated.onboardingCompleted ? "/trips" : "/welcome");
  };

  const handleContinueAsGuest = () => {
    const updated = saveUserProfile({ mode: "guest" });
    setProfile(updated);
    router.push(updated.onboardingCompleted ? "/plan" : "/welcome");
  };

  const handleDeleteLocalData = () => {
    clearAllLocalData();
    setName("");
    setEmail("");
    setProfile(loadUserProfile());
    setCleared(true);
    window.setTimeout(() => setCleared(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4EF]">
      <Navbar />

      <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <Card className="p-2">
            <CardHeader className="items-center text-center">
              <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C6FF3D] text-[#0B0B0D] shadow-[0_0_24px_rgba(198,255,61,0.22)]">
                <Compass className="h-6 w-6" strokeWidth={2.2} />
              </span>
              <Badge variant="neutral">Phase 1 · Local Profile</Badge>
              <CardTitle className="mt-1 text-2xl">
                {profile.name
                  ? `Welcome back, ${profile.name}`
                  : "Sign in to GigScene"}
              </CardTitle>
              <CardDescription>
                Personalize your trips on this device, or jump straight in as a
                guest with zero sign-up.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-5">
              {cleared && (
                <div className="rounded-xl border border-[#C6FF3D]/35 bg-[#C6FF3D]/10 px-3.5 py-2.5 text-center text-xs text-[#F4F4EF]">
                  All local trips and profile data cleared from this browser.
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-[#FF6B5E]/40 bg-[#FF6B5E]/10 px-3.5 py-2.5 text-xs text-[#FF6B5E]">
                  {error}
                </div>
              )}

              <form onSubmit={handleLocalSignIn} className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="login-name">Your Name *</Label>
                  <Input
                    id="login-name"
                    placeholder="e.g., Aryan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="login-email">Email (optional)</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <Button type="submit" size="lg" className="mt-1 w-full">
                  <UserCheck className="h-4 w-4" />
                  Continue with Local Profile
                </Button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#26262C]" />
                <span className="mx-3 text-[11px] uppercase tracking-wider text-[#9A9AA3]">
                  or
                </span>
                <div className="flex-grow border-t border-[#26262C]" />
              </div>

              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={handleContinueAsGuest}
              >
                Continue as Guest (No Account Needed)
                <ArrowRight className="h-4 w-4" />
              </Button>

              <div className="flex items-start gap-2 rounded-xl border border-white/[0.07] bg-[#0B0B0D]/70 p-3 text-[11px] leading-relaxed text-[#9A9AA3]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF3D]" />
                <span>
                  Cloud sync &amp; shared group logins (Supabase Auth) unlock in
                  Phase 3. Right now, your trips stay private in browser storage.
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-[#26262C] pt-3 text-xs">
                <Link
                  href="/welcome"
                  className="text-[#C6FF3D] hover:underline"
                >
                  Open Walkthrough
                </Link>
                <button
                  type="button"
                  onClick={handleDeleteLocalData}
                  className="inline-flex items-center gap-1 text-[#9A9AA3] transition-colors hover:text-[#FF6B5E] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Local Data
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
