import type { GeoPoint, TransportMode } from "../../types/trip.ts";
import {
  estimateFallbackDurationMins,
  estimateIndicativeFareInr,
  haversineDistanceKm,
} from "./fareGuidance.ts";
import type { RouteEstimate, RouteProvider } from "./routeTypes.ts";

/**
 * Zero-key open routing provider using OpenStreetMap Nominatim + OSRM,
 * with automatic Haversine offline fallback so route planning never breaks.
 */
export class OpenStreetRouteProvider implements RouteProvider {
  readonly name = "osrm_osm";

  async geocodePlace(query: string): Promise<GeoPoint | null> {
    const trimmed = query.trim();
    if (!trimmed) return null;

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(
        trimmed
      )}`;
      const res = await fetch(url, {
        headers: {
          "User-Agent": "GigScene/1.0 (https://gig-scene.vercel.app)",
          "Accept-Language": "en",
        },
        signal: AbortSignal.timeout(5000),
      });

      if (!res.ok) return null;
      const results = (await res.json()) as Array<{
        lat: string;
        lon: string;
        display_name?: string;
      }>;
      const first = results[0];
      if (!first) return null;

      const lat = Number(first.lat);
      const lon = Number(first.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

      return {
        lat,
        lon,
        label: first.display_name
          ? first.display_name.split(",").slice(0, 2).join(", ").trim()
          : trimmed,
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
    const profile = mode === "walking" ? "foot" : "driving";

    try {
      const url = `https://router.project-osrm.org/route/v1/${profile}/${from.lon},${from.lat};${to.lon},${to.lat}?overview=simplified&geometries=geojson`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5500) });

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
            providerName: "osrm_osm",
            isApproximateFallback: false,
            ...guidance,
          };
        }
      }
    } catch {
      // Fall through cleanly to Haversine math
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
