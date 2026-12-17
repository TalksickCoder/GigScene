import type { Trip } from "@/types/trip";

/**
 * StorageProvider defines how trips are saved and loaded.
 * Phase 1 uses LocalStorageProvider; Phase 3 swaps in SupabaseProvider
 * without touching UI or calculation code.
 */
export interface StorageProvider {
  listTrips(): Promise<Trip[]>;
  getTrip(id: string): Promise<Trip | null>;
  saveTrip(trip: Trip): Promise<Trip>;
  deleteTrip(id: string): Promise<void>;
  restoreSampleTrips(): Promise<Trip[]>;
}
