import type { WeeklySavingsPlan } from "../types/trip";
import { safeNonNegative } from "./totals.ts";

/**
 * Calculate how much to save per week until the event date.
 * Uses cashNeededOnTrip so already-paid tickets aren't counted twice.
 */
export function calculateWeeklySavings(
  cashNeededOnTrip: number,
  tripDateISO: string,
  todayISO?: string
): WeeklySavingsPlan {
  const safeCash = safeNonNegative(cashNeededOnTrip);
  const baseDate = todayISO ? new Date(`${todayISO}T00:00:00`) : new Date();
  const normalizedToday = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate()
  );

  const parsedTrip = new Date(`${tripDateISO}T00:00:00`);
  if (Number.isNaN(parsedTrip.getTime())) {
    return {
      daysUntilTrip: 0,
      weeksLeft: 1,
      amountRemainingToSave: safeCash,
      weeklyTarget: safeCash,
      isPastOrToday: true,
    };
  }

  const diffMs = parsedTrip.getTime() - normalizedToday.getTime();
  const daysUntilTrip = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  const isPastOrToday = daysUntilTrip <= 0;
  const weeksLeft = Math.max(1, Math.ceil(daysUntilTrip / 7));
  const weeklyTarget = Math.ceil(safeCash / weeksLeft);

  return {
    daysUntilTrip,
    weeksLeft,
    amountRemainingToSave: safeCash,
    weeklyTarget,
    isPastOrToday,
  };
}
