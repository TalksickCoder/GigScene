"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface HeroSectionProps {
  onReplayWelcome?: () => void;
}

/** Calm, uncluttered landing hero with primary headline and 2 clear actions. */
export function HeroSection({ onReplayWelcome }: HeroSectionProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="pt-12 pb-8 sm:pt-20 sm:pb-12">
      <div className="mx-auto flex max-w-5xl flex-col items-start gap-5 px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
        >
          <Badge variant="lime">
            <Sparkles className="h-3.5 w-3.5" />
            Door-to-Door Experience Budget Planner
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.04 }}
          className="font-display max-w-3xl text-4xl font-bold tracking-tight text-[#F4F4EF] sm:text-6xl sm:leading-[1.06]"
        >
          Plan the experience.{" "}
          <span className="text-[#C6FF3D]">Know the expense.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.08 }}
          className="max-w-xl text-base leading-relaxed text-[#9A9AA3] sm:text-lg"
        >
          See the true cost of going out — transport both ways, tickets, food,
          and a safe ride home — before you leave your door.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.12 }}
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
          {onReplayWelcome ? (
            <button
              type="button"
              onClick={onReplayWelcome}
              className="w-fit text-xs text-[#9A9AA3] transition-colors hover:text-[#C6FF3D] cursor-pointer"
            >
              Replay welcome walkthrough →
            </button>
          ) : (
            <Link
              href="/welcome"
              className="w-fit text-xs text-[#9A9AA3] transition-colors hover:text-[#C6FF3D]"
            >
              Replay welcome walkthrough →
            </Link>
          )}
        </motion.div>
      </div>
    </section>
  );
}
