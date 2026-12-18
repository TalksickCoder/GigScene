import type { CurrencyCode, ExperienceType } from "@/types/trip";

export interface UserProfile {
  name: string;
  email: string;
  mode: "guest" | "local_account";
  homeLocation: string;
  defaultCurrency: CurrencyCode;
  typicalBudget: number;
  favoriteExperience: ExperienceType;
  onboardingCompleted: boolean;
  updatedAt: string;
}

const PROFILE_KEY = "gigscene_profile_v1";
const TRIPS_KEY = "gigscene_trips_v1";

export const DEFAULT_PROFILE: UserProfile = {
  name: "",
  email: "",
  mode: "guest",
  homeLocation: "",
  defaultCurrency: "INR",
  typicalBudget: 3000,
  favoriteExperience: "concert",
  onboardingCompleted: false,
  updatedAt: "",
};

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

export function loadUserProfile(): UserProfile {
  if (!isBrowser()) return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return { ...DEFAULT_PROFILE, ...parsed };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveUserProfile(patch: Partial<UserProfile>): UserProfile {
  const current = loadUserProfile();
  const next: UserProfile = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  if (isBrowser()) {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    notifyProfileUpdated();
  }
  return next;
}

export function clearAllLocalData(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(PROFILE_KEY);
  window.localStorage.removeItem(TRIPS_KEY);
  notifyProfileUpdated();
}

/** Subscribe helper for React useSyncExternalStore without hydration mismatch. */
export function subscribeProfileStorage(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener("gigscene-profile-updated", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("gigscene-profile-updated", handler);
  };
}

export function notifyProfileUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("gigscene-profile-updated"));
  }
}
