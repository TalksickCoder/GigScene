import type {
  BudgetAnalysis,
  BudgetStatusLevel,
  BudgetSuggestion,
  Trip,
} from "../types/trip";
import {
  getActiveSegments,
  safeNonNegative,
  sumTransportByAlternative,
  type CoreTotals,
} from "./totals.ts";

const STATUS_LABELS: Record<BudgetStatusLevel, string> = {
  comfortably_within: "Comfortably within budget",
  within: "Within budget",
  near_limit: "Near limit",
  over_budget: "Over budget",
};

/**
 * Evaluate budget health and generate practical, non-shaming tips.
 * Safety rule: Never suggest removing a safe return journey or emergency reserve.
 */
export function analyzeBudget(trip: Trip, totals: CoreTotals): BudgetAnalysis {
  const budgetLimit = safeNonNegative(trip.budgetLimit);
  const expected = totals.expectedTotal;
  const difference = budgetLimit - expected;

  const percentUsed =
    budgetLimit > 0
      ? Math.round((expected / budgetLimit) * 100)
      : expected > 0
        ? 100
        : 0;

  let status: BudgetStatusLevel = "comfortably_within";
  if (budgetLimit <= 0 && expected > 0) {
    status = "over_budget";
  } else if (expected > budgetLimit) {
    status = "over_budget";
  } else if (percentUsed >= 95) {
    status = "near_limit";
  } else if (percentUsed > 75) {
    status = "within";
  }

  const suggestions: BudgetSuggestion[] = [];

  if (status === "near_limit" || status === "over_budget") {
    // 1. Check if a cheaper outbound alternative exists
    if (trip.activeOutboundAlternative !== "cheapest") {
      const cheapestOut = sumTransportByAlternative(
        trip.segments,
        "outbound",
        "cheapest"
      );
      const hasCheapestOut =
        getActiveSegments(trip.segments, "outbound", "cheapest").length > 0;
      if (hasCheapestOut && cheapestOut < totals.outboundTransport) {
        suggestions.push({
          id: "compare-outbound-cheapest",
          title: "Compare cheapest outbound route",
          detail:
            "Switching your outbound legs to the Cheapest option keeps the same destination for less.",
          potentialSavings: totals.outboundTransport - cheapestOut,
        });
      }
    }

    // 2. Check if a cheaper return alternative exists (only if it has segments — never suggest dropping return!)
    if (trip.activeReturnAlternative !== "cheapest") {
      const cheapestRet = sumTransportByAlternative(
        trip.segments,
        "return",
        "cheapest"
      );
      const hasCheapestRet =
        getActiveSegments(trip.segments, "return", "cheapest").length > 0;
      if (hasCheapestRet && cheapestRet < totals.returnTransport) {
        suggestions.push({
          id: "compare-return-cheapest",
          title: "Compare cheapest safe return route",
          detail:
            "Check if the Cheapest return option still runs safely at your finish time.",
          potentialSavings: totals.returnTransport - cheapestRet,
        });
      }
    }

    // 3. Optional food & misc items
    const optionalSpend = trip.expenses
      .filter((e) => !e.isEssential && e.category !== "ticket")
      .reduce((sum, e) => sum + safeNonNegative(e.estimatedAmount), 0);

    if (optionalSpend > 0) {
      suggestions.push({
        id: "trim-optional-items",
        title: "Trim optional food or extras",
        detail:
          "You have optional snacks, drinks, or merch marked as non-essential that can be capped.",
        potentialSavings: optionalSpend,
      });
    }

    // 4. Impulse buffer review (keep emergencyReserve untouched!)
    if (totals.impulseBuffer > 0) {
      suggestions.push({
        id: "review-impulse-buffer",
        title: "Adjust impulse spending buffer",
        detail:
          "Lowering your impulse buffer gives instant breathing room while keeping your emergency reserve intact.",
        potentialSavings: totals.impulseBuffer,
      });
    }
  }

  return {
    status,
    label: STATUS_LABELS[status],
    percentUsed,
    difference,
    suggestions,
  };
}
