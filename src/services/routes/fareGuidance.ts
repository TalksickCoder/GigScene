import type { TransportMode } from "../../types/trip.ts";

/** Great-circle Haversine distance in kilometers between two coordinates. */
export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/** Estimate travel duration in minutes from distance when routing API is unavailable. */
export function estimateFallbackDurationMins(
  distanceKm: number,
  mode: TransportMode
): number {
  const speedKmh: Record<TransportMode, number> = {
    walking: 4.5,
    auto: 22,
    taxi: 28,
    bus: 20,
    local_train: 38,
    metro: 34,
    intercity_train: 58,
    intercity_bus: 48,
    personal_vehicle: 30,
    other: 25,
  };
  const speed = speedKmh[mode] || 25;
  return Math.max(5, Math.round((distanceKm / speed) * 60));
}

/**
 * Honest approximate Indian fare guidance based on distance and mode.
 * Clearly labelled as an editable estimate — never claimed as live metered pricing.
 */
export function estimateIndicativeFareInr(
  distanceKm: number,
  mode: TransportMode
): { suggestedFareInr: number; fareGuidanceNote: string } {
  const d = Math.max(0.5, distanceKm);

  switch (mode) {
    case "walking":
      return {
        suggestedFareInr: 0,
        fareGuidanceNote: "Walking leg (₹0)",
      };
    case "auto": {
      const est = Math.round(Math.max(30, 25 + d * 15));
      return {
        suggestedFareInr: est,
        fareGuidanceNote: `Typical meter/Rapido auto estimate for ~${d} km (verify in app)`,
      };
    }
    case "taxi": {
      const est = Math.round(Math.max(80, 50 + d * 21));
      return {
        suggestedFareInr: est,
        fareGuidanceNote: `Typical Uber/Ola cab estimate for ~${d} km (higher during late-night surge)`,
      };
    }
    case "bus": {
      const est = d <= 5 ? 15 : d <= 15 ? 30 : 50;
      return {
        suggestedFareInr: est,
        fareGuidanceNote: `Typical city bus estimate for ~${d} km`,
      };
    }
    case "local_train": {
      const est = d <= 10 ? 10 : d <= 25 ? 20 : 35;
      return {
        suggestedFareInr: est,
        fareGuidanceNote: `Typical 2nd-class local train estimate for ~${d} km`,
      };
    }
    case "metro": {
      const est = d <= 5 ? 20 : d <= 15 ? 35 : 50;
      return {
        suggestedFareInr: est,
        fareGuidanceNote: `Typical metro fare estimate for ~${d} km`,
      };
    }
    case "intercity_train": {
      const est = Math.round(Math.max(80, d * 0.95));
      return {
        suggestedFareInr: est,
        fareGuidanceNote: `Typical 2S/express train estimate for ~${d} km (check IRCTC)`,
      };
    }
    case "intercity_bus": {
      const est = Math.round(Math.max(180, d * 2.8));
      return {
        suggestedFareInr: est,
        fareGuidanceNote: `Typical intercity AC/MSRTC bus estimate for ~${d} km (check RedBus)`,
      };
    }
    case "personal_vehicle": {
      const est = Math.round(Math.max(20, d * 6.5));
      return {
        suggestedFareInr: est,
        fareGuidanceNote: `Estimated fuel share for ~${d} km`,
      };
    }
    default: {
      const est = Math.round(Math.max(30, d * 12));
      return {
        suggestedFareInr: est,
        fareGuidanceNote: `Rough distance estimate for ~${d} km`,
      };
    }
  }
}
