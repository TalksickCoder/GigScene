import type {
  ExpenseItem,
  ExperienceType,
  Segment,
  Trip,
} from "../types/trip.ts";

/**
 * Generate an editable starter blueprint from minimal trip info (Start + Venue + Experience).
 * Every generated item is explicitly labelled as an editable estimate (never presented as live data).
 */
export function buildStarterPlan(params: {
  startLocation: string;
  venueName: string;
  experienceType: ExperienceType;
  participantCount: number;
  returnTime?: string;
}): { segments: Segment[]; expenses: ExpenseItem[] } {
  const { startLocation, venueName, experienceType, participantCount, returnTime } =
    params;
  const isBigEvent =
    experienceType === "concert" ||
    experienceType === "festival" ||
    experienceType === "vacation" ||
    experienceType === "road_trip";

  const now = Date.now();
  const safeCount = Math.max(1, participantCount);
  const splitType = safeCount > 1 ? "equal" : "individual";

  const segments: Segment[] = isBigEvent
    ? [
        // OUTBOUND: Balanced
        {
          id: `seg-${now}-ob-1`,
          direction: "outbound",
          alternative: "balanced",
          sortOrder: 1,
          from: startLocation,
          to: "Main Transit Hub / Station",
          mode: "auto",
          durationMins: 15,
          waitingMins: 5,
          estimatedFare: 80 * (safeCount > 3 ? 2 : 1),
          priceSource: "provider_estimate",
          notes: "Starter estimate (Auto/Rapido) — edit if needed",
        },
        {
          id: `seg-${now}-ob-2`,
          direction: "outbound",
          alternative: "balanced",
          sortOrder: 2,
          from: "Main Transit Hub / Station",
          to: `${venueName} Area`,
          mode: "intercity_train",
          durationMins: 90,
          waitingMins: 10,
          estimatedFare: 150 * safeCount,
          priceSource: "provider_estimate",
          notes: "Starter estimate (Train/Bus) — edit if needed",
        },
        {
          id: `seg-${now}-ob-3`,
          direction: "outbound",
          alternative: "balanced",
          sortOrder: 3,
          from: `${venueName} Area`,
          to: `${venueName} Gate`,
          mode: "auto",
          durationMins: 10,
          waitingMins: 5,
          estimatedFare: 60,
          priceSource: "provider_estimate",
          notes: "Last-mile auto estimate",
        },
        // OUTBOUND: Cheapest
        {
          id: `seg-${now}-oc-1`,
          direction: "outbound",
          alternative: "cheapest",
          sortOrder: 1,
          from: startLocation,
          to: `${venueName} Bus/Train Stop`,
          mode: "bus",
          durationMins: 110,
          waitingMins: 15,
          estimatedFare: 90 * safeCount,
          priceSource: "provider_estimate",
          notes: "Starter estimate (Public bus/local)",
        },
        // OUTBOUND: Convenient
        {
          id: `seg-${now}-ov-1`,
          direction: "outbound",
          alternative: "convenient",
          sortOrder: 1,
          from: startLocation,
          to: venueName,
          mode: "taxi",
          durationMins: 65,
          waitingMins: 5,
          estimatedFare: 650,
          priceSource: "provider_estimate",
          notes: "Starter estimate (Direct Uber/Ola cab)",
        },
        // RETURN: Balanced
        {
          id: `seg-${now}-rb-1`,
          direction: "return",
          alternative: "balanced",
          sortOrder: 1,
          from: `${venueName} Gate`,
          to: "Return Transit Hub",
          mode: "taxi",
          durationMins: 20,
          waitingMins: 10,
          departureTime: returnTime || "23:15",
          estimatedFare: 240,
          priceSource: "provider_estimate",
          notes: "Starter return cab estimate (higher at night)",
        },
        {
          id: `seg-${now}-rb-2`,
          direction: "return",
          alternative: "balanced",
          sortOrder: 2,
          from: "Return Transit Hub",
          to: startLocation,
          mode: "intercity_bus",
          durationMins: 95,
          waitingMins: 15,
          estimatedFare: 250 * safeCount,
          priceSource: "provider_estimate",
          notes: "Starter return bus/train estimate",
        },
        // RETURN: Cheapest
        {
          id: `seg-${now}-rc-1`,
          direction: "return",
          alternative: "cheapest",
          sortOrder: 1,
          from: venueName,
          to: startLocation,
          mode: "bus",
          durationMins: 120,
          waitingMins: 20,
          departureTime: returnTime || "23:15",
          estimatedFare: 120 * safeCount,
          priceSource: "provider_estimate",
          notes: "Starter night bus/train estimate (verify last timings)",
        },
        // RETURN: Convenient
        {
          id: `seg-${now}-rv-1`,
          direction: "return",
          alternative: "convenient",
          sortOrder: 1,
          from: venueName,
          to: startLocation,
          mode: "taxi",
          durationMins: 60,
          waitingMins: 10,
          departureTime: returnTime || "23:15",
          estimatedFare: 850,
          priceSource: "provider_estimate",
          notes: "Starter late-night direct cab estimate",
        },
      ]
    : [
        // Local outing (Movie, College Event, Food Outing, Exhibition)
        {
          id: `seg-${now}-ob-1`,
          direction: "outbound",
          alternative: "balanced",
          sortOrder: 1,
          from: startLocation,
          to: venueName,
          mode: "metro",
          durationMins: 25,
          waitingMins: 5,
          estimatedFare: 40 * safeCount,
          priceSource: "provider_estimate",
          notes: "Starter estimate (Metro / Bus + short walk)",
        },
        {
          id: `seg-${now}-oc-1`,
          direction: "outbound",
          alternative: "cheapest",
          sortOrder: 1,
          from: startLocation,
          to: venueName,
          mode: "bus",
          durationMins: 35,
          waitingMins: 10,
          estimatedFare: 20 * safeCount,
          priceSource: "provider_estimate",
          notes: "Starter city bus estimate",
        },
        {
          id: `seg-${now}-ov-1`,
          direction: "outbound",
          alternative: "convenient",
          sortOrder: 1,
          from: startLocation,
          to: venueName,
          mode: "taxi",
          durationMins: 20,
          waitingMins: 5,
          estimatedFare: 220,
          priceSource: "provider_estimate",
          notes: "Starter direct Uber/Ola cab",
        },
        {
          id: `seg-${now}-rb-1`,
          direction: "return",
          alternative: "balanced",
          sortOrder: 1,
          from: venueName,
          to: startLocation,
          mode: "auto",
          durationMins: 25,
          waitingMins: 8,
          departureTime: returnTime || "21:30",
          estimatedFare: 150,
          priceSource: "provider_estimate",
          notes: "Starter return auto estimate",
        },
        {
          id: `seg-${now}-rc-1`,
          direction: "return",
          alternative: "cheapest",
          sortOrder: 1,
          from: venueName,
          to: startLocation,
          mode: "bus",
          durationMins: 35,
          waitingMins: 12,
          departureTime: returnTime || "21:30",
          estimatedFare: 25 * safeCount,
          priceSource: "provider_estimate",
          notes: "Starter return bus/metro estimate",
        },
        {
          id: `seg-${now}-rv-1`,
          direction: "return",
          alternative: "convenient",
          sortOrder: 1,
          from: venueName,
          to: startLocation,
          mode: "taxi",
          durationMins: 20,
          waitingMins: 5,
          departureTime: returnTime || "21:30",
          estimatedFare: 280,
          priceSource: "provider_estimate",
          notes: "Starter evening cab estimate",
        },
      ];

  const expenses: ExpenseItem[] = [
    {
      id: `exp-${now}-water`,
      category: "food",
      subcategory: "water",
      description: "Water & hydration (starter estimate)",
      estimatedAmount: 60 * safeCount,
      isEssential: true,
      alreadyPaid: false,
      priceSource: "provider_estimate",
      splitType,
    },
    {
      id: `exp-${now}-meal`,
      category: "food",
      subcategory: isBigEvent ? "dinner" : "snacks",
      description: isBigEvent
        ? "Meal before/after event (starter estimate)"
        : "Snacks / cafe stop (starter estimate)",
      estimatedAmount: (isBigEvent ? 250 : 180) * safeCount,
      isEssential: true,
      alreadyPaid: false,
      priceSource: "provider_estimate",
      splitType,
    },
  ];

  return { segments, expenses };
}

export function applyStarterPlanToTrip(trip: Trip): Trip {
  const { segments, expenses } = buildStarterPlan({
    startLocation: trip.startLocation,
    venueName: trip.venueName,
    experienceType: trip.experienceType,
    participantCount: trip.participantCount,
    returnTime: trip.returnTime,
  });

  return {
    ...trip,
    segments,
    expenses: [...trip.expenses, ...expenses],
  };
}
