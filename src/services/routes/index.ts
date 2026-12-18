import { MapboxRouteProvider } from "./mapboxProvider.ts";
import { OpenStreetRouteProvider } from "./osmProvider.ts";
import type { RouteProvider } from "./routeTypes.ts";

export * from "./fareGuidance.ts";
export * from "./routeTypes.ts";

/**
 * Return the configured RouteProvider.
 * Uses Mapbox if MAPBOX_ACCESS_TOKEN is set; otherwise uses zero-key OpenStreetMap/OSRM.
 */
export function getRouteProvider(): RouteProvider {
  const mapboxToken = process.env.MAPBOX_ACCESS_TOKEN?.trim();
  if (mapboxToken) {
    return new MapboxRouteProvider(mapboxToken);
  }
  return new OpenStreetRouteProvider();
}
