/**
 * Tiny localStorage cache for the most recent active alerts payload, so the
 * emergency siren UI still renders if the user momentarily loses connectivity.
 */
const KEY = "aegis:active-alerts:cache";

export interface CachedAlert {
  id: string;
  title: string;
  message: string;
  kind: string;
  severity: string;
  status: string;
  exitInstructions: string[];
  direction?: string | null;
  bearing?: number | null;
  distanceKm?: number | null;
  location?: string | null;
  lat?: number | null;
  lng?: number | null;
  createdAt: string;
}

export function cacheAlerts(alerts: CachedAlert[]): void {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ at: Date.now(), alerts }),
    );
  } catch {
    /* ignore */
  }
}

export function readCachedAlerts(): CachedAlert[] | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; alerts: CachedAlert[] };
    // Cached payload is valid for 30 minutes
    if (Date.now() - parsed.at > 30 * 60 * 1000) return null;
    return parsed.alerts;
  } catch {
    return null;
  }
}
