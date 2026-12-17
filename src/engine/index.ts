import type { Trip, TripCalculationSummary } from "../types/trip";
import { analyzeBudget } from "./budgetStatus.ts";
import { calculateWeeklySavings } from "./savings.ts";
import { calculateCoreTotals } from "./totals.ts";
import { validateTrip } from "./validation.ts";

export * from "./currency.ts";
export * from "./totals.ts";
export * from "./budgetStatus.ts";
export * from "./savings.ts";
export * from "./validation.ts";

/** Run the complete GigScene calculation, budget analysis, savings plan, and validation. */
export function calculateTripSummary(
  trip: Trip,
  todayISO?: string
): TripCalculationSummary {
  const totals = calculateCoreTotals(trip);
  const budgetAnalysis = analyzeBudget(trip, totals);
  const weeklySavings = calculateWeeklySavings(
    totals.cashNeededOnTrip,
    trip.tripDate,
    todayISO
  );
  const validationIssues = validateTrip(trip);

  return {
    ...totals,
    budgetAnalysis,
    weeklySavings,
    validationIssues,
  };
}
