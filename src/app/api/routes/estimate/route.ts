import type { NextRequest } from "next/server";
import { getRouteProvider } from "@/services/routes";
import { OpenStreetRouteProvider } from "@/services/routes/osmProvider";
import type { GeoPoint, TransportMode } from "@/types/trip";

interface EstimateRequestBody {
  from?: string;
  to?: string;
  fromCoords?: GeoPoint;
  toCoords?: GeoPoint;
  mode?: TransportMode;
}

export async function POST(request: NextRequest) {
  let body: EstimateRequestBody;
  try {
    body = (await request.json()) as EstimateRequestBody;
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const fromText = body.from?.trim() ?? "";
  const toText = body.to?.trim() ?? "";
  const mode: TransportMode = body.mode ?? "auto";

  if ((!fromText && !body.fromCoords) || (!toText && !body.toCoords)) {
    return Response.json(
      { error: "Both 'from' and 'to' locations are required" },
      { status: 400 }
    );
  }

  const provider = getRouteProvider();
  const osmFallback = new OpenStreetRouteProvider();

  let fromPoint = body.fromCoords ?? (await provider.geocodePlace(fromText));
  if (!fromPoint && provider.name !== "osrm_osm") {
    fromPoint = await osmFallback.geocodePlace(fromText);
  }

  let toPoint = body.toCoords ?? (await provider.geocodePlace(toText));
  if (!toPoint && provider.name !== "osrm_osm") {
    toPoint = await osmFallback.geocodePlace(toText);
  }

  if (!fromPoint || !toPoint) {
    return Response.json(
      {
        error: !fromPoint
          ? `Could not locate "${fromText}". Try adding the city name (e.g., "Wakad, Pune").`
          : `Could not locate "${toText}". Try adding the city name (e.g., "Dadar, Mumbai").`,
      },
      { status: 404 }
    );
  }

  const estimate = await provider.estimateRoute(fromPoint, toPoint, mode);
  return Response.json(estimate);
}
