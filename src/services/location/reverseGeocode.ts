export type LocationLookupResult =
  | { ok: true; label: string }
  | { ok: false; message: string };

/**
 * Request browser GPS coordinates (only when user clicks) and resolve them
 * to a human-readable neighborhood/city label via /api/geocode/reverse.
 */
export function detectReadableLocation(): Promise<LocationLookupResult> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve({
        ok: false,
        message: "Location is not supported in this browser. Please type your area manually.",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        try {
          const res = await fetch(
            `/api/geocode/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`
          );
          if (!res.ok) {
            resolve({
              ok: false,
              message:
                "GPS found, but could not look up your street/area name (offline or busy). Please type your area manually.",
            });
            return;
          }

          const data = (await res.json()) as { label?: string };
          if (data.label) {
            resolve({ ok: true, label: data.label });
          } else {
            resolve({
              ok: false,
              message: "Could not match an area name. Please type it manually.",
            });
          }
        } catch {
          resolve({
            ok: false,
            message:
              "Network unavailable to look up your area name. Please type it manually.",
          });
        }
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          resolve({
            ok: false,
            message: "Location permission declined — manual entry works great.",
          });
        } else {
          resolve({
            ok: false,
            message: "Could not get your location right now — please type manually.",
          });
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  });
}
