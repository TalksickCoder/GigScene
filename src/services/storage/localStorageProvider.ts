import { SAMPLE_TRIPS } from "@/data/presets";
import type { Trip } from "@/types/trip";
import type { StorageProvider } from "./storageProvider";

const STORAGE_KEY = "gigscene_trips_v1";

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function readRawTrips(): Trip[] | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Trip[]) : [];
  } catch {
    return [];
  }
}

function writeTripsToStorage(trips: Trip[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
}

function ensureInitialized(): Trip[] {
  const existing = readRawTrips();
  if (existing === null) {
    const seeded = [...SAMPLE_TRIPS];
    writeTripsToStorage(seeded);
    return seeded;
  }
  return existing;
}

export class LocalStorageProvider implements StorageProvider {
  async listTrips(): Promise<Trip[]> {
    if (!isBrowser()) return [];
    return ensureInitialized();
  }

  async getTrip(id: string): Promise<Trip | null> {
    const trips = await this.listTrips();
    return trips.find((t) => t.id === id) ?? null;
  }

  async saveTrip(trip: Trip): Promise<Trip> {
    const base = ensureInitialized();
    const now = new Date().toISOString();
    const updatedTrip: Trip = {
      ...trip,
      updatedAt: now,
      createdAt: trip.createdAt || now,
    };

    const index = base.findIndex((t) => t.id === updatedTrip.id);
    if (index >= 0) {
      base[index] = updatedTrip;
    } else {
      base.unshift(updatedTrip);
    }

    writeTripsToStorage(base);
    return updatedTrip;
  }

  async deleteTrip(id: string): Promise<void> {
    const base = ensureInitialized();
    const filtered = base.filter((t) => t.id !== id);
    writeTripsToStorage(filtered);
  }

  async restoreSampleTrips(): Promise<Trip[]> {
    const current = ensureInitialized();
    const existingIds = new Set(current.map((t) => t.id));
    const missingSamples = SAMPLE_TRIPS.filter((s) => !existingIds.has(s.id));
    const merged = [...current, ...missingSamples];
    writeTripsToStorage(merged);
    return merged;
  }
}

export const storageProvider: StorageProvider = new LocalStorageProvider();
