"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Global Framer Motion config that respects the user's reduced-motion OS setting. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: "easeOut" }}>
      {children}
    </MotionConfig>
  );
}
