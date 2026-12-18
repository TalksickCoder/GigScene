import type { GeoPoint, TransportMode } from "../../types/trip.ts";

export interface RouteEstimate {
  fromPoint: GeoPoint;
  toPoint: GeoPoint;
  distanceKm: number;
  durationMins: number;
  pathCoords: [number, number][]; // [lat, lon]
  providerName: "mapbox" | "osrm_osm" | "offline_fallback";
  isApproximateFallback: boolean;
  suggestedFareInr: number;
  fareGuidanceNote: string;
}

export interface RouteProvider {
  readonly name: string;
  geocodePlace(query: string): Promise<GeoPoint | null>;
  estimateRoute(
    from: GeoPoint,
    to: GeoPoint,
    mode: TransportMode
  ): Promise<RouteEstimate>;
}
