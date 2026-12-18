"use client";

import { motion } from "framer-motion";
import {
  ArrowLeftRight,
  CalendarClock,
  TrainFront,
  Utensils,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STEPS = [
  {
    step: "01",
    icon: TrainFront,
    title: "Map every door-to-door leg",
    description:
      "Stack auto, bus, metro, train, or cab segments — or start from 1-click estimates and compare Cheapest, Balanced, and Convenient routes.",
  },
  {
    step: "02",
    icon: ArrowLeftRight,
    title: "Plan a separate safe return",
    description:
      "Midnight rides cost more than afternoon buses. Plan your return separately with late-night reminders before you leave home.",
  },
  {
    step: "03",
    icon: Utensils,
    title: "Include food, merch & buffers",
    description:
      "Tag essentials vs. optional treats, add a guilt-free impulse buffer, and keep a protected emergency reserve.",
  },
  {
    step: "04",
    icon: CalendarClock,
    title: "Know your weekly savings goal",
    description:
      "See Minimum, Expected, and Maximum estimates clearly labelled, exclude already-paid tickets, and split evenly with friends.",
  },
];

/** Scroll-revealed How It Works section with generous whitespace. */
export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-14 sm:px-6 sm:py-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col gap-2"
      >
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
          Built for nights out,{" "}
          <span className="text-[#C6FF3D]">not spreadsheets.</span>
        </h2>
        <p className="max-w-xl text-sm leading-relaxed text-[#9A9AA3] sm:text-base">
          Honest estimates from your doorstep to the venue and back home
          safely.
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2">
        {STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.28, delay: idx * 0.04 }}
            >
              <Card className="h-full hover:border-white/[0.16]">
                <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0B0B0D] text-[#C6FF3D]">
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
    </section>
  );
}
