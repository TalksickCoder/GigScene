export type ExperienceType =
  | "concert"
  | "festival"
  | "road_trip"
  | "vacation"
  | "movie"
  | "exhibition"
  | "food_outing"
  | "college_event"
  | "custom";

export type TransportMode =
  | "auto"
  | "taxi"
  | "bus"
  | "local_train"
  | "metro"
  | "intercity_train"
  | "intercity_bus"
  | "personal_vehicle"
  | "walking"
  | "other";

export type JourneyDirection = "outbound" | "return";

export type RouteAlternative = "cheapest" | "balanced" | "convenient";

export type PriceSource =
  | "verified_price"
  | "provider_estimate"
  | "user_entered"
  | "calculated_allowance";

export type FoodCategory =
  | "breakfast"
  | "lunch"
  | "dinner"
  | "snacks"
  | "drinks"
  | "water"
  | "venue_food"
  | "custom";

export type MiscCategory =
  | "merchandise"
  | "shopping"
  | "parking"
  | "locker"
  | "photography"
  | "entertainment"
  | "accommodation"
  | "other";

export type ExpenseCategory = "ticket" | "food" | "misc";

export type SplitType = "individual" | "equal" | "custom";

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

export interface GeoPoint {
  lat: number;
  lon: number;
  label?: string;
}

export interface Segment {
  id: string;
  direction: JourneyDirection;
  alternative: RouteAlternative;
  sortOrder: number;
  from: string;
  to: string;
  fromCoords?: GeoPoint;
  toCoords?: GeoPoint;
  pathCoords?: [number, number][]; // [lat, lon] pairs for map polyline
  mode: TransportMode;
  distanceKm?: number;
  durationMins: number;
  waitingMins: number;
  departureTime?: string; // HH:MM (24h)
  arrivalTime?: string; // HH:MM (24h)
  estimatedFare: number;
  actualFare?: number;
  priceSource: PriceSource;
  notes?: string;
}

export interface ExpenseItem {
  id: string;
  category: ExpenseCategory;
  subcategory: string; // FoodCategory | MiscCategory | "ticket"
  description: string;
  estimatedAmount: number;
  actualAmount?: number;
  isEssential: boolean;
  alreadyPaid: boolean;
  priceSource: PriceSource;
  splitType: SplitType;
  paidByParticipantId?: string;
}

export interface Participant {
  id: string;
  name: string;
  isOwner?: boolean;
}

export interface Trip {
  id: string;
  name: string;
  experienceType: ExperienceType;
  startLocation: string;
  venueName: string;
  venueLocation: string;
  tripDate: string; // YYYY-MM-DD
  arrivalTime?: string; // HH:MM
  returnTime?: string; // HH:MM
  participantCount: number;
  participants: Participant[];
  budgetLimit: number;
  currency: CurrencyCode;
  activeOutboundAlternative: RouteAlternative;
  activeReturnAlternative: RouteAlternative;
  segments: Segment[];
  expenses: ExpenseItem[];
  impulseBuffer: number;
  emergencyReserve: number;
  status: "planning" | "active" | "completed";
  isSample?: boolean;
  sampleLabel?: string;
  createdAt: string;
  updatedAt: string;
}

export type BudgetStatusLevel =
  | "comfortably_within"
  | "within"
  | "near_limit"
  | "over_budget";

export interface BudgetSuggestion {
  id: string;
  title: string;
  detail: string;
  potentialSavings: number;
}

export interface BudgetAnalysis {
  status: BudgetStatusLevel;
  label: string;
  percentUsed: number;
  difference: number; // positive = remaining, negative = over budget
  suggestions: BudgetSuggestion[];
}

export interface WeeklySavingsPlan {
  daysUntilTrip: number;
  weeksLeft: number;
  amountRemainingToSave: number;
  weeklyTarget: number;
  isPastOrToday: boolean;
}

export interface ValidationIssue {
  code: string;
  severity: "error" | "warning" | "info";
  message: string;
}

export interface TripCalculationSummary {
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
  budgetAnalysis: BudgetAnalysis;
  weeklySavings: WeeklySavingsPlan;
  validationIssues: ValidationIssue[];
}
