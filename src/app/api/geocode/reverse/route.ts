import type { NextRequest } from "next/server";

interface NominatimAddress {
  neighbourhood?: string;
  suburb?: string;
  quarter?: string;
  residential?: string;
  road?: string;
  village?: string;
  town?: string;
  city_district?: string;
  city?: string;
  state_district?: string;
  state?: string;
}

interface NominatimResponse {
  display_name?: string;
  address?: NominatimAddress;
}

function formatReadableLocation(data: NominatimResponse): string | null {
  const addr = data.address;
  if (!addr) {
    if (!data.display_name) return null;
    return data.display_name.split(",").slice(0, 2).join(", ").trim();
  }

  const area =
    addr.suburb ||
    addr.neighbourhood ||
    addr.quarter ||
    addr.residential ||
    addr.village ||
    addr.town ||
    addr.road;

  const city =
    addr.city || addr.town || addr.city_district || addr.state_district || addr.state;

  if (area && city && area.toLowerCase() !== city.toLowerCase()) {
    return `${area}, ${city}`;
  }
  if (city) return city;
  if (area) return area;

  return data.display_name
    ? data.display_name.split(",").slice(0, 2).join(", ").trim()
    : null;
}

export async function GET(request: NextRequest) {
  const latParam = request.nextUrl.searchParams.get("lat");
  const lonParam = request.nextUrl.searchParams.get("lon");

  const lat = Number(latParam);
  const lon = Number(lonParam);

  if (
    latParam === null ||
    lonParam === null ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return Response.json(
      { error: "Invalid latitude or longitude" },
      { status: 400 }
    );
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lon)}&zoom=16&addressdetails=1`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "GigScene/1.0 (https://gig-scene.vercel.app)",
        "Accept-Language": "en",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return Response.json(
        { error: "Location lookup service unavailable" },
        { status: 502 }
      );
    }

    const data = (await res.json()) as NominatimResponse;
    const label = formatReadableLocation(data);

    if (!label) {
      return Response.json(
        { error: "Could not resolve an area name" },
        { status: 404 }
      );
    }

    return Response.json({
      label,
      fullDisplayName: data.display_name ?? label,
    });
  } catch {
    return Response.json(
      { error: "Timed out resolving address" },
      { status: 504 }
    );
  }
}
