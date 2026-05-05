import { DEFAULT_GLOBAL, type ComparisonState } from "@/types/car";

const KEY = "tco.comparison.v1";

export function loadState(): ComparisonState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ComparisonState>;
    if (!parsed.cars) return null;
    // Migrate state saved before global assumptions existed: derive global
    // from the first car so all cars keep their previous values.
    const global =
      parsed.global ??
      (parsed.cars[0]
        ? {
            annualMileage: parsed.cars[0].annualMileage,
            gasPrice: parsed.cars[0].gasPrice,
            ownershipYears: parsed.cars[0].ownershipYears,
          }
        : DEFAULT_GLOBAL);
    return { cars: parsed.cars, baselineId: parsed.baselineId, global };
  } catch {
    return null;
  }
}

export function saveState(state: ComparisonState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // ignore quota / private mode errors
  }
}

export function clearState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
