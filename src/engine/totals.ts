import type {
  ExpenseCategory,
  JourneyDirection,
  RouteAlternative,
  Segment,
  Trip,
} from "../types/trip";

/** Clamp any number to a finite non-negative value. */
export function safeNonNegative(value: number | undefined | null): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.max(0, value);
}

/** Get segments matching a specific direction and route alternative, sorted by sortOrder. */
export function getActiveSegments(
  segments: Segment[],
  direction: JourneyDirection,
  alternative: RouteAlternative
): Segment[] {
  return segments
    .filter((s) => s.direction === direction && s.alternative === alternative)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Sum estimated fares for one direction + route alternative. */
export function sumTransportByAlternative(
  segments: Segment[],
  direction: JourneyDirection,
  alternative: RouteAlternative
): number {
  return getActiveSegments(segments, direction, alternative).reduce(
    (sum, seg) => sum + safeNonNegative(seg.estimatedFare),
    0
  );
}

/** Sum expenses by category, optionally filtering to essential or already-paid items. */
export function sumExpensesByCategory(
  trip: Trip,
  category: ExpenseCategory,
  options?: { essentialOnly?: boolean; excludeAlreadyPaid?: boolean }
): number {
  return trip.expenses
    .filter((item) => {
      if (item.category !== category) return false;
      if (options?.essentialOnly && !item.isEssential) return false;
      if (options?.excludeAlreadyPaid && item.alreadyPaid) return false;
      return true;
    })
    .reduce((sum, item) => sum + safeNonNegative(item.estimatedAmount), 0);
}

export interface CoreTotals {
  outboundTransport: number;
  returnTransport: number;
  totalTransport: number;
  ticketTotal: number;
  foodTotal: number;
  miscTotal: number;
  impulseBuffer: number;
  emergencyReserve: number;
  minimumTotal: number;
  expectedTotal: number;
  maximumTotal: number;
  alreadyPaidTotal: number;
  cashNeededOnTrip: number;
  perPersonExpected: number;
  perPersonCashNeeded: number;
}

const VARIABLE_SURGE_MULTIPLIER = 0.15;

/**
 * Compute Minimum, Expected, and Maximum door-to-door totals.
 * - Minimum: Transport + Ticket + Essential Food + Essential Misc (no optional items or buffers).
 * - Expected: All planned categories + Impulse Buffer + Emergency Reserve.
 * - Maximum: Expected + 15% variability cushion on non-verified transport & food estimates.
 */
export function calculateCoreTotals(trip: Trip): CoreTotals {
  const outboundSegs = getActiveSegments(
    trip.segments,
    "outbound",
    trip.activeOutboundAlternative
  );
  const returnSegs = getActiveSegments(
    trip.segments,
    "return",
    trip.activeReturnAlternative
  );

  const outboundTransport = outboundSegs.reduce(
    (sum, s) => sum + safeNonNegative(s.estimatedFare),
    0
  );
  const returnTransport = returnSegs.reduce(
    (sum, s) => sum + safeNonNegative(s.estimatedFare),
    0
  );
  const totalTransport = outboundTransport + returnTransport;

  const ticketTotal = sumExpensesByCategory(trip, "ticket");
  const foodTotal = sumExpensesByCategory(trip, "food");
  const miscTotal = sumExpensesByCategory(trip, "misc");
  const impulseBuffer = safeNonNegative(trip.impulseBuffer);
  const emergencyReserve = safeNonNegative(trip.emergencyReserve);

  const essentialFood = sumExpensesByCategory(trip, "food", {
    essentialOnly: true,
  });
  const essentialMisc = sumExpensesByCategory(trip, "misc", {
    essentialOnly: true,
  });

  const minimumTotal =
    totalTransport + ticketTotal + essentialFood + essentialMisc;

  const expectedTotal =
    totalTransport +
    ticketTotal +
    foodTotal +
    miscTotal +
    impulseBuffer +
    emergencyReserve;

  const variableTransport = [...outboundSegs, ...returnSegs]
    .filter((s) => s.priceSource !== "verified_price")
    .reduce((sum, s) => sum + safeNonNegative(s.estimatedFare), 0);

  const variableFood = trip.expenses
    .filter((e) => e.category === "food" && e.priceSource !== "verified_price")
    .reduce((sum, e) => sum + safeNonNegative(e.estimatedAmount), 0);

  const variableCushion = Math.round(
    (variableTransport + variableFood) * VARIABLE_SURGE_MULTIPLIER
  );

  const maximumTotal = expectedTotal + variableCushion;

  const alreadyPaidTotal = trip.expenses
    .filter((e) => e.alreadyPaid)
    .reduce((sum, e) => sum + safeNonNegative(e.estimatedAmount), 0);

  const cashNeededOnTrip = Math.max(0, expectedTotal - alreadyPaidTotal);

  const safeParticipants = Math.max(1, Math.floor(trip.participantCount || 1));
  const perPersonExpected = Math.round(expectedTotal / safeParticipants);
  const perPersonCashNeeded = Math.round(cashNeededOnTrip / safeParticipants);

  return {
    outboundTransport,
    returnTransport,
    totalTransport,
    ticketTotal,
    foodTotal,
    miscTotal,
    impulseBuffer,
    emergencyReserve,
    minimumTotal,
    expectedTotal,
    maximumTotal,
    alreadyPaidTotal,
    cashNeededOnTrip,
    perPersonExpected,
    perPersonCashNeeded,
  };
}
