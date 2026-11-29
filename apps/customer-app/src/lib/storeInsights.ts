/**
 * Helpers for the "far branch" warnings shown across the shopping screens.
 * A branch farther than FAR_STORE_DISTANCE_KM from the delivery address gets
 * a long-lead-time warning instead of the usual same-day promise.
 */
import { FAR_STORE_DISTANCE_KM } from '@pharmago/shared';

export function isFarStoreDistance(distanceKm: number | null | undefined): boolean {
  return typeof distanceKm === 'number' && distanceKm > FAR_STORE_DISTANCE_KM;
}

export function formatStoreDistance(distanceKm: number): string {
  if (distanceKm >= 100) return `about ${Math.round(distanceKm / 10) * 10} km`;
  if (distanceKm >= 10) return `about ${Math.round(distanceKm)} km`;
  return `about ${distanceKm.toFixed(1)} km`;
}
