"use client";

import { motion } from "framer-motion";
import {
  Car,
  Compass,
  Film,
  GraduationCap,
  Music,
  Palette,
  Plane,
  Sparkles,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { ExperienceType } from "@/types/trip";

export interface ExperienceOption {
  type: ExperienceType;
  label: string;
  hint: string;
  icon: LucideIcon;
  defaultImpulse: number;
  defaultEmergency: number;
}

export const EXPERIENCE_OPTIONS: ExperienceOption[] = [
  {
    type: "concert",
    label: "Concert",
    hint: "Live gig, arena tour, indie show",
    icon: Music,
    defaultImpulse: 300,
    defaultEmergency: 400,
  },
  {
    type: "festival",
    label: "Festival",
    hint: "Music fest, multi-stage weekend",
    icon: Sparkles,
    defaultImpulse: 500,
    defaultEmergency: 500,
  },
  {
    type: "college_event",
    label: "College Event",
    hint: "Campus fest, pro-show, tech fest",
    icon: GraduationCap,
    defaultImpulse: 200,
    defaultEmergency: 200,
  },
  {
    type: "road_trip",
    label: "Road Trip",
    hint: "Highway drive, hill station run",
    icon: Car,
    defaultImpulse: 400,
    defaultEmergency: 600,
  },
  {
    type: "vacation",
    label: "Vacation",
    hint: "Multi-day getaway or staycation",
    icon: Plane,
    defaultImpulse: 800,
    defaultEmergency: 1000,
  },
  {
    type: "movie",
    label: "Movie",
    hint: "IMAX, late show, mall outing",
    icon: Film,
    defaultImpulse: 200,
    defaultEmergency: 150,
  },
  {
    type: "exhibition",
    label: "Exhibition",
    hint: "Art show, pop-up, comic con",
    icon: Palette,
    defaultImpulse: 300,
    defaultEmergency: 250,
  },
  {
    type: "food_outing",
    label: "Food Outing",
    hint: "Cafe hop, street food trail",
    icon: UtensilsCrossed,
    defaultImpulse: 250,
    defaultEmergency: 200,
  },
  {
    type: "custom",
    label: "Custom",
    hint: "Anything else you're heading out for",
    icon: Compass,
    defaultImpulse: 250,
    defaultEmergency: 300,
  },
];

interface ExperienceSelectorProps {
  selected: ExperienceType;
  onSelect: (option: ExperienceOption) => void;
}

/** Grid of 9 experience types for Step 1 of trip setup. */
export function ExperienceSelector({
  selected,
  onSelect,
}: ExperienceSelectorProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {EXPERIENCE_OPTIONS.map((option) => {
        const Icon = option.icon;
        const isSelected = selected === option.type;

        return (
          <motion.button
            key={option.type}
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            onClick={() => onSelect(option)}
            className={`flex items-start gap-3.5 rounded-[20px] border p-4 text-left transition-colors cursor-pointer ${
              isSelected
                ? "border-[#C6FF3D] bg-[#C6FF3D]/10"
                : "border-[#26262C] bg-[#151519] hover:border-[#3A3A44]"
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                isSelected
                  ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B0B0D]"
                  : "border-[#26262C] bg-[#0B0B0D] text-[#C6FF3D]"
              }`}
            >
              <Icon className="h-5 w-5" />
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="font-display text-base font-semibold text-[#F4F4EF]">
                {option.label}
              </span>
              <span className="text-xs leading-relaxed text-[#9A9AA3]">
                {option.hint}
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
