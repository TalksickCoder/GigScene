"use client";

import { motion } from "framer-motion";
import { Compass } from "lucide-react";

interface PageLoaderProps {
  label?: string;
}

/** Sleek dark loading screen shown during slow connections or route transitions. */
export function PageLoader({
  label = "Loading your experience budget...",
}: PageLoaderProps) {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-5xl flex-col items-center justify-center gap-6 px-4 py-12 sm:px-6">
      <div className="flex flex-col items-center gap-4 rounded-[20px] border border-white/[0.08] bg-[#151519]/75 px-8 py-7 text-center shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C6FF3D] text-[#0B0B0D] shadow-[0_0_24px_rgba(198,255,61,0.28)]"
        >
          <Compass className="h-6 w-6" strokeWidth={2.2} />
        </motion.div>

        <div className="flex flex-col gap-1">
          <p className="font-display text-base font-semibold text-[#F4F4EF]">
            {label}
          </p>
          <p className="text-xs text-[#9A9AA3]">
            Hang tight — preparing your route and budget details.
          </p>
        </div>

        <div className="h-1.5 w-44 overflow-hidden rounded-full bg-[#26262C]">
          <motion.div
            animate={{ x: ["-100%", "100%"] }}
            transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-1/2 rounded-full bg-[#C6FF3D]"
          />
        </div>
      </div>

      {/* Subtle Skeleton Preview */}
      <div className="grid w-full gap-4 sm:grid-cols-2">
        <div className="h-28 animate-pulse rounded-[20px] border border-white/[0.06] bg-[#151519]/60" />
        <div className="h-28 animate-pulse rounded-[20px] border border-white/[0.06] bg-[#151519]/60" />
      </div>
    </div>
  );
}
