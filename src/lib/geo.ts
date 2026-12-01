export type LatLng = { lat: number; lng: number };
export const M_TO_FT = 1 / 0.3048;
export const SQM_TO_SQFT = M_TO_FT ** 2;
export const PLOT_SQFT = 5000; // 50ft x 100ft
export const AZARE: LatLng = { lat: 11.6765, lng: 10.1948 };

const R = 6378137;
const rad = (d: number) => (d * Math.PI) / 180;

export function distanceM(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
}

/** Geodesic polygon area in m² (spherical approximation). */
export function polygonAreaM2(pts: LatLng[]): number {
  if (pts.length < 3) return 0;
  let total = 0;
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    if (!p1 || !p2) continue;
    total += rad(p2.lng - p1.lng) * (2 + Math.sin(rad(p1.lat)) + Math.sin(rad(p2.lat)));
  }
  return Math.abs((total * R * R) / 2);
}

export function areaSummary(pts: LatLng[]) {
  const m2 = polygonAreaM2(pts);
  const ft2 = m2 * SQM_TO_SQFT;
  return { m2, ft2, plots: ft2 / PLOT_SQFT };
}

export type GpsFix = LatLng & { acc: number; timestamp: number };
export const MAX_GPS_ACCURACY_M = 10;
export function usableGpsFix(fix: GpsFix | null, now = Date.now()): fix is GpsFix {
  return Boolean(fix && Number.isFinite(fix.lat) && Math.abs(fix.lat) <= 90 && Number.isFinite(fix.lng) && Math.abs(fix.lng) <= 180 && fix.acc >= 0 && fix.acc <= MAX_GPS_ACCURACY_M && now - fix.timestamp <= 15000 && now >= fix.timestamp);
}

export function finishBoundary(corners: LatLng[], trail: LatLng[]): LatLng[] {
  if (corners.length > 0 && corners.length < 3) throw new Error("Mark at least three corners before finishing.");
  const points = [...(corners.length ? corners : trail)];
  const first = points[0], last = points[points.length - 1];
  if (points.length > 3 && first && last && distanceM(first, last) < 0.8) points.pop();
  if (points.length < 3 || polygonAreaM2(points) < 1) throw new Error("A boundary needs at least three distinct points enclosing an area.");
  return points;
}
