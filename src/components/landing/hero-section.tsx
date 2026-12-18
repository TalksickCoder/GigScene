"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/** Landing page hero with primary headline, subtitle, and working anchor CTAs. */
export function HeroSection() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-10 sm:pt-20 sm:pb-14">
      <div className="mx-auto flex max-w-5xl flex-col items-start gap-6 px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-wrap items-center gap-2"
        >
          <Badge variant="lime">
            <Sparkles className="h-3.5 w-3.5" />
            Door-to-Door Experience Budgeting
          </Badge>
          <Badge variant="neutral">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C6FF3D]" />
            Built for concerts, fests & weekend trips
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="font-display max-w-3xl text-4xl font-bold tracking-tight text-[#F4F4EF] sm:text-6xl sm:leading-[1.06]"
        >
          Plan the experience.{" "}
          <span className="text-[#C6FF3D]">Know the expense.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="max-w-2xl text-base leading-relaxed text-[#9A9AA3] sm:text-lg"
        >
          Tickets are never the full story. GigScene prices every leg from
          leaving home to getting back safely — auto, bus, train, food,
          impulse buffer, and late-night return — before you step out.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="flex flex-col gap-3 pt-1"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/plan">
              <Button size="lg">
                Start Planning
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => scrollTo("how-it-works")}
            >
              Explore Features
              <ArrowDown className="h-4 w-4" />
            </Button>
          </div>
          <Link
            href="/welcome"
            className="w-fit text-xs text-[#9A9AA3] transition-colors hover:text-[#C6FF3D]"
          >
            New to GigScene? Take the 30-sec onboarding walkthrough →
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
