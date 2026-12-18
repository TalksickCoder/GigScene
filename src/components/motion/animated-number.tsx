"use client";

import { animate, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { formatCurrency } from "@/engine";
import type { CurrencyCode } from "@/types/trip";

interface AnimatedCurrencyProps {
  value: number;
  currency?: CurrencyCode;
  className?: string;
}

/** Smoothly counts up and down when currency totals change. */
export function AnimatedCurrency({
  value,
  currency = "INR",
  className,
}: AnimatedCurrencyProps) {
  const prefersReduced = useReducedMotion();
  const motionVal = useMotionValue(value);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (prefersReduced) {
      motionVal.set(value);
      return;
    }

    const controls = animate(motionVal, value, {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });

    return () => controls.stop();
  }, [value, prefersReduced, motionVal]);

  const shown = prefersReduced ? value : displayValue;
  return <span className={className}>{formatCurrency(shown, currency)}</span>;
}
