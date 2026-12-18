import type { GeoPoint, TransportMode } from "../../types/trip.ts";
import {
  estimateFallbackDurationMins,
  estimateIndicativeFareInr,
  haversineDistanceKm,
} from "./fareGuidance.ts";
import type { RouteEstimate, RouteProvider } from "./routeTypes.ts";

function mapboxProfile(mode: TransportMode): "driving" | "walking" {
  return mode === "walking" ? "walking" : "driving";
}

/**
 * Provider using Mapbox Geocoding + Directions API.
 * Activated automatically when MAPBOX_ACCESS_TOKEN is set on the server.
 */
export class MapboxRouteProvider implements RouteProvider {
  readonly name = "mapbox";
  private readonly token: string;

  constructor(token: string) {
    this.token = token;
  }

  async geocodePlace(query: string): Promise<GeoPoint | null> {
    const trimmed = query.trim();
    if (!trimmed) return null;

    try {
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
        trimmed
      )}.json?limit=1&access_token=${encodeURIComponent(this.token)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;

      const data = (await res.json()) as {
        features?: Array<{ center?: [number, number]; place_name?: string }>;
      };
      const first = data.features?.[0];
      if (!first?.center) return null;

      return {
        lon: first.center[0],
        lat: first.center[1],
        label: first.place_name || trimmed,
      };
    } catch {
      return null;
    }
  }

  async estimateRoute(
    from: GeoPoint,
    to: GeoPoint,
    mode: TransportMode
  ): Promise<RouteEstimate> {
    const profile = mapboxProfile(mode);

    try {
      const url = `https://api.mapbox.com/directions/v5/mapbox/${profile}/${from.lon},${from.lat};${to.lon},${to.lat}?geometries=geojson&overview=simplified&access_token=${encodeURIComponent(
        this.token
      )}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        const data = (await res.json()) as {
          routes?: Array<{
            distance: number;
            duration: number;
            geometry?: { coordinates?: [number, number][] };
          }>;
        };
        const route = data.routes?.[0];
        if (route) {
          const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
          const durationMins =
            mode === "intercity_train" ||
            mode === "metro" ||
            mode === "local_train"
              ? estimateFallbackDurationMins(distanceKm, mode)
              : Math.max(2, Math.round(route.duration / 60));

          const pathCoords: [number, number][] = (
            route.geometry?.coordinates ?? []
          ).map(([lon, lat]) => [lat, lon]);

          const guidance = estimateIndicativeFareInr(distanceKm, mode);
          return {
            fromPoint: from,
            toPoint: to,
            distanceKm,
            durationMins,
            pathCoords:
              pathCoords.length >= 2
                ? pathCoords
                : [
                    [from.lat, from.lon],
                    [to.lat, to.lon],
                  ],
            providerName: "mapbox",
            isApproximateFallback: false,
            ...guidance,
          };
        }
      }
    } catch {
      // Fall through cleanly to Haversine math below
    }

    const distanceKm = haversineDistanceKm(from.lat, from.lon, to.lat, to.lon);
    const durationMins = estimateFallbackDurationMins(distanceKm, mode);
    const guidance = estimateIndicativeFareInr(distanceKm, mode);

    return {
      fromPoint: from,
      toPoint: to,
      distanceKm,
      durationMins,
      pathCoords: [
        [from.lat, from.lon],
        [to.lat, to.lon],
      ],
      providerName: "offline_fallback",
      isApproximateFallback: true,
      ...guidance,
    };
  }
}
