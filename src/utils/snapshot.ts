// Encode/decode tournament state for QR URL snapshot.
// Uses btoa(encodeURIComponent(json)) — no external dependencies, handles all Unicode.
// TODO: swap the URL hash approach for a real-time Supabase/Firebase channel if live
// multi-device sync is needed; the snapshot scheme is intentional for the offline case.

export function encodeSnapshot(data: object): string {
  return btoa(encodeURIComponent(JSON.stringify(data)));
}

export function decodeSnapshot(str: string): unknown {
  try {
    return JSON.parse(decodeURIComponent(atob(str)));
  } catch {
    return null;
  }
}
