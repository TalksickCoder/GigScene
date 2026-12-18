import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SAMPLE_TRIPS } from "../../data/presets.ts";
import { buildStarterPlan } from "../../data/starterTemplates.ts";
import {
  estimateFallbackDurationMins,
  estimateIndicativeFareInr,
  haversineDistanceKm,
} from "../../services/routes/fareGuidance.ts";
import { calculateTripSummary, formatCurrency } from "../index.ts";
import type { Trip } from "../../types/trip.ts";

describe("GigScene Calculation Engine", () => {
  it("computes Wakad -> Mumbai concert totals, min/expected/max, and late-night warning", () => {
    const concert = SAMPLE_TRIPS[0];
    const summary = calculateTripSummary(concert, "2026-12-17");

    // Outbound balanced: 60 + 30 + 150 + 10 + 0 = 250
    assert.equal(summary.outboundTransport, 250);
    // Return balanced: 240 + 480 + 100 = 820
    assert.equal(summary.returnTransport, 820);
    assert.equal(summary.totalTransport, 1070);
    assert.equal(summary.ticketTotal, 1499);
    // Food: 80 (essential) + 250 (essential) + 350 (optional) = 680
    assert.equal(summary.foodTotal, 680);
    // Misc: 100 (optional)
    assert.equal(summary.miscTotal, 100);
    // Minimum: 1070 + 1499 + (80 + 250) + 0 = 2899
    assert.equal(summary.minimumTotal, 2899);
    // Expected: 1070 + 1499 + 680 + 100 + 300 (impulse) + 400 (emergency) = 4049
    assert.equal(summary.expectedTotal, 4049);
    assert.ok(summary.maximumTotal > summary.expectedTotal);

    // Budget is 3500, so 4049 is over_budget by 549
    assert.equal(summary.budgetAnalysis.status, "over_budget");
    assert.equal(summary.budgetAnalysis.difference, -549);

    // Suggestions should include cheaper outbound route, optional items, and impulse buffer
    // and NEVER suggest removing return journey or emergency reserve
    const suggestionIds = summary.budgetAnalysis.suggestions.map((s) => s.id);
    assert.ok(suggestionIds.includes("compare-outbound-cheapest"));
    assert.ok(suggestionIds.includes("trim-optional-items"));
    assert.ok(suggestionIds.includes("review-impulse-buffer"));

    const codes = summary.validationIssues.map((i) => i.code);
    assert.ok(codes.includes("LATE_NIGHT_RETURN"));
  });

  it("handles already-paid tickets and group equal split properly", () => {
    const fest = SAMPLE_TRIPS[1];
    const summary = calculateTripSummary(fest, "2026-12-17");

    // Outbound: 60, Return: 210, Ticket: 900 (alreadyPaid), Food: 900, Impulse: 200, Emergency: 200
    assert.equal(summary.expectedTotal, 2470);
    assert.equal(summary.alreadyPaidTotal, 900);
    assert.equal(summary.cashNeededOnTrip, 1570);
    assert.equal(summary.perPersonExpected, Math.round(2470 / 3));
    assert.equal(summary.perPersonCashNeeded, Math.round(1570 / 3));
    assert.equal(summary.weeklySavings.amountRemainingToSave, 1570);
  });

  it("matches the prompt over-budget example (₹2000 limit vs ₹2300 spend)", () => {
    const customTrip: Trip = {
      id: "test-example",
      name: "Test Concert",
      experienceType: "concert",
      startLocation: "Home",
      venueName: "Arena",
      venueLocation: "City",
      tripDate: "2027-01-01",
      participantCount: 1,
      participants: [{ id: "p-1", name: "You", isOwner: true }],
      budgetLimit: 2000,
      currency: "INR",
      activeOutboundAlternative: "balanced",
      activeReturnAlternative: "balanced",
      impulseBuffer: 0,
      emergencyReserve: 0,
      status: "planning",
      createdAt: "2026-12-17T00:00:00.000Z",
      updatedAt: "2026-12-17T00:00:00.000Z",
      segments: [
        {
          id: "s1",
          direction: "outbound",
          alternative: "balanced",
          sortOrder: 1,
          from: "Home",
          to: "Arena",
          mode: "metro",
          durationMins: 30,
          waitingMins: 5,
          estimatedFare: 250,
          priceSource: "user_entered",
        },
        {
          id: "s2",
          direction: "return",
          alternative: "balanced",
          sortOrder: 1,
          from: "Arena",
          to: "Home",
          mode: "auto",
          durationMins: 30,
          waitingMins: 5,
          estimatedFare: 250,
          priceSource: "user_entered",
        },
      ],
      expenses: [
        {
          id: "e1",
          category: "ticket",
          subcategory: "ticket",
          description: "Ticket",
          estimatedAmount: 1500,
          isEssential: true,
          alreadyPaid: false,
          priceSource: "verified_price",
          splitType: "individual",
        },
        {
          id: "e2",
          category: "food",
          subcategory: "snacks",
          description: "Snacks",
          estimatedAmount: 300,
          isEssential: false,
          alreadyPaid: false,
          priceSource: "user_entered",
          splitType: "individual",
        },
      ],
    };

    const summary = calculateTripSummary(customTrip, "2026-12-17");
    assert.equal(summary.expectedTotal, 2300);
    assert.equal(summary.budgetAnalysis.status, "over_budget");
    assert.equal(summary.budgetAnalysis.difference, -300);
  });

  it("flags missing return route, missing food, and guards against negative inputs", () => {
    const brokenTrip: Trip = {
      ...SAMPLE_TRIPS[0],
      name: "",
      participantCount: 0,
      impulseBuffer: -100,
      segments: [],
      expenses: [],
    };

    const summary = calculateTripSummary(brokenTrip, "2026-12-17");
    assert.equal(summary.impulseBuffer, 0);
    assert.equal(summary.perPersonExpected, 400); // emergencyReserve only, clamped participantCount = 1

    const codes = summary.validationIssues.map((i) => i.code);
    assert.ok(codes.includes("MISSING_NAME"));
    assert.ok(codes.includes("INVALID_PARTICIPANTS"));
    assert.ok(codes.includes("NEGATIVE_AMOUNT"));
    assert.ok(codes.includes("MISSING_OUTBOUND_ROUTE"));
    assert.ok(codes.includes("MISSING_RETURN_ROUTE"));
    assert.ok(codes.includes("NO_FOOD_ENTERED"));
  });

  it("switches cheapest, balanced, and convenient alternatives on both sample trips", () => {
    for (const trip of SAMPLE_TRIPS) {
      const cheapest = calculateTripSummary(
        {
          ...trip,
          activeOutboundAlternative: "cheapest",
          activeReturnAlternative: "cheapest",
        },
        "2026-12-17"
      );
      const balanced = calculateTripSummary(
        {
          ...trip,
          activeOutboundAlternative: "balanced",
          activeReturnAlternative: "balanced",
        },
        "2026-12-17"
      );
      const convenient = calculateTripSummary(
        {
          ...trip,
          activeOutboundAlternative: "convenient",
          activeReturnAlternative: "convenient",
        },
        "2026-12-17"
      );

      assert.ok(cheapest.outboundTransport < balanced.outboundTransport);
      assert.ok(balanced.outboundTransport < convenient.outboundTransport);
      assert.ok(cheapest.returnTransport < balanced.returnTransport);
      assert.ok(balanced.returnTransport < convenient.returnTransport);
    }
  });

  it("builds complete editable starter templates from minimal trip inputs", () => {
    const starter = buildStarterPlan({
      startLocation: "Wakad",
      venueName: "BKC Jio World",
      experienceType: "concert",
      participantCount: 2,
      returnTime: "23:30",
    });

    assert.ok(starter.segments.length >= 6);
    assert.ok(starter.expenses.length >= 2);
    for (const dir of ["outbound", "return"] as const) {
      for (const alt of ["cheapest", "balanced", "convenient"] as const) {
        assert.ok(
          starter.segments.some(
            (s) => s.direction === dir && s.alternative === alt
          ),
          `Expected starter template to include ${dir}/${alt}`
        );
      }
    }
  });

  it("estimates Haversine distance, fallback duration, and indicative Indian fares", () => {
    // Approx Wakad (18.5987, 73.7602) -> Pune Jn (18.5289, 73.8744)
    const km = haversineDistanceKm(18.5987, 73.7602, 18.5289, 73.8744);
    assert.ok(km > 10 && km < 18, `Expected ~14km, got ${km}`);

    const mins = estimateFallbackDurationMins(km, "auto");
    assert.ok(mins >= 25 && mins <= 50);

    const autoFare = estimateIndicativeFareInr(km, "auto");
    const walkFare = estimateIndicativeFareInr(2, "walking");
    assert.ok(autoFare.suggestedFareInr > 100);
    assert.equal(walkFare.suggestedFareInr, 0);
  });

  it("formats INR with Indian grouping", () => {
    assert.equal(formatCurrency(125000, "INR"), "₹1,25,000");
  });
});
