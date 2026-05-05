import type { CarComparisonItem, GlobalAssumptions } from "@/types/car";

export type ShareableState = {
  cars: CarComparisonItem[];
  baselineId?: string;
  global: GlobalAssumptions;
};

/**
 * Encode the comparison state as a URL-safe base64 string of the JSON.
 * UTF-8 safe (handles em-dashes etc. that vanilla btoa would choke on).
 */
export function encodeShare(state: ShareableState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function decodeShare(s: string): ShareableState | null {
  try {
    const standardized = s.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (standardized.length % 4)) % 4;
    const padded = standardized + "=".repeat(padLen);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as ShareableState;
    if (!parsed || !Array.isArray(parsed.cars) || !parsed.global) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const SHARE_PARAM = "s";

export function buildShareUrl(state: ShareableState): string {
  const encoded = encodeShare(state);
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set(SHARE_PARAM, encoded);
  return url.toString();
}
