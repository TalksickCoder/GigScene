"use client";

import { motion } from "framer-motion";
import {
  ArrowLeftRight,
  CalendarClock,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Utensils,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STEPS = [
  {
    step: "01",
    icon: TrainFront,
    title: "Map every door-to-door leg",
    description:
      "Stack auto, bus, metro, local train, or cab segments in order. Compare Cheapest, Balanced, and Most Convenient routes side by side.",
  },
  {
    step: "02",
    icon: ArrowLeftRight,
    title: "Plan a separate safe return",
    description:
      "Return trips cost more at midnight. GigScene tracks your return route separately and reminds you about late-night gaps before you go.",
  },
  {
    step: "03",
    icon: Utensils,
    title: "Include food, merch & buffers",
    description:
      "Tag essentials vs. optional treats, add an impulse buffer and emergency reserve, and never get caught short at the venue.",
  },
  {
    step: "04",
    icon: CalendarClock,
    title: "Hit your weekly savings goal",
    description:
      "See Minimum, Expected, and Maximum estimates clearly labelled, track already-paid tickets, and know exactly what to save per week.",
  },
];

const EXPERIENCES = [
  "Concerts",
  "Festivals",
  "Road Trips",
  "College Events",
  "Food Outings",
  "Exhibitions",
  "Movies",
  "Weekend Trips",
];

/** Scroll-revealed How It Works section explaining GigScene simply. */
export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-14 sm:px-6 sm:py-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col gap-3"
      >
        <Badge variant="neutral" className="w-fit">
          <Sparkles className="h-3.5 w-3.5 text-[#C6FF3D]" />
          How GigScene Works
        </Badge>
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
          Not a banking app. A{" "}
          <span className="text-[#C6FF3D]">real-world night-out</span> planner.
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#9A9AA3] sm:text-base">
          Designed for students and friend groups who want clarity before
          leaving home — with honest estimates, zero clutter, and no shaming.
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2">
        {STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
            >
              <Card className="h-full transition-colors hover:border-[#3A3A44]">
                <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#26262C] bg-[#0B0B0D] text-[#C6FF3D]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-xs font-semibold tracking-widest text-[#9A9AA3]">
                    {item.step}
                  </span>
                </CardHeader>
                <CardContent className="flex flex-col gap-2 pt-2">
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                  <p className="text-sm leading-relaxed text-[#9A9AA3]">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col gap-3 rounded-[20px] border border-[#26262C] bg-[#151519] p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-2.5 text-sm font-medium text-[#F4F4EF]">
          <ShieldCheck className="h-5 w-5 text-[#C6FF3D]" />
          Works for every kind of outing:
        </div>
        <div className="flex flex-wrap gap-2">
          {EXPERIENCES.map((exp) => (
            <Badge key={exp} variant="neutral">
              {exp}
            </Badge>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
