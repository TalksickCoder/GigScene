import type { Trip, ValidationIssue } from "../types/trip";
import { getActiveSegments } from "./totals.ts";

function isLateNightTime(hhmm?: string): boolean {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return false;
  const hour = Number(hhmm.split(":")[0]);
  return hour >= 23 || hour < 5;
}

/** Validate trip inputs, missing routes, late-night safety, and edge cases. */
export function validateTrip(trip: Trip): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!trip.name.trim()) {
    issues.push({
      code: "MISSING_NAME",
      severity: "error",
      message: "Give your experience a name so you can recognize it later.",
    });
  }

  if (trip.participantCount < 1 || !Number.isFinite(trip.participantCount)) {
    issues.push({
      code: "INVALID_PARTICIPANTS",
      severity: "error",
      message: "At least 1 person is required for a trip plan.",
    });
  }

  if (trip.budgetLimit < 0 || trip.impulseBuffer < 0 || trip.emergencyReserve < 0) {
    issues.push({
      code: "NEGATIVE_AMOUNT",
      severity: "error",
      message: "Budgets and allowances cannot be negative.",
    });
  }

  const hasNegativeSegment = trip.segments.some((s) => s.estimatedFare < 0);
  const hasNegativeExpense = trip.expenses.some((e) => e.estimatedAmount < 0);
  if (hasNegativeSegment || hasNegativeExpense) {
    issues.push({
      code: "NEGATIVE_ITEM",
      severity: "error",
      message: "One or more fares or expense amounts are negative.",
    });
  }

  const outbound = getActiveSegments(
    trip.segments,
    "outbound",
    trip.activeOutboundAlternative
  );
  const returnSegs = getActiveSegments(
    trip.segments,
    "return",
    trip.activeReturnAlternative
  );

  if (outbound.length === 0) {
    issues.push({
      code: "MISSING_OUTBOUND_ROUTE",
      severity: "warning",
      message:
        "No outbound transport legs added yet. Add how you are getting there.",
    });
  }

  if (returnSegs.length === 0) {
    issues.push({
      code: "MISSING_RETURN_ROUTE",
      severity: "warning",
      message:
        "No return journey planned yet. Always plan and confirm a safe way home before leaving.",
    });
  }

  const hasLateReturn =
    isLateNightTime(trip.returnTime) ||
    returnSegs.some(
      (s) => isLateNightTime(s.departureTime) || isLateNightTime(s.arrivalTime)
    );

  if (hasLateReturn) {
    issues.push({
      code: "LATE_NIGHT_RETURN",
      severity: "info",
      message:
        "Late-night return detected (11 PM – 5 AM). Expect surge fares, fewer buses/trains, and confirm a safe ride home.",
    });
  }

  const hasFood = trip.expenses.some((e) => e.category === "food");
  if (!hasFood) {
    issues.push({
      code: "NO_FOOD_ENTERED",
      severity: "info",
      message:
        "No food or water planned yet. Even water and quick snacks add up at events.",
    });
  }

  return issues;
}
