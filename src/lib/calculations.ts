import type { CarComparisonItem, CostField } from "@/types/car";

/** Round to 2 decimals. All computed money values pass through this so we
 *  never persist or display a 17-digit float like 1516.6120894817977. */
export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function resolveCost(field: CostField): number {
  return Number.isFinite(field.value) ? field.value : 0;
}

export function makeImportedField(value: number): CostField {
  return { value, source: "imported", importedValue: value };
}

export function makeComputedField(value: number): CostField {
  return { value, source: "computed" };
}

export function makeManualField(value: number): CostField {
  return { value, source: "manual", manualValue: value };
}

/**
 * Standard amortized loan payment.
 * If APR is 0, payment is principal / termMonths.
 */
export function monthlyPayment(
  price: number,
  downPayment: number,
  aprPct: number,
  termMonths: number,
): number {
  const principal = Math.max(0, price - downPayment);
  if (termMonths <= 0) return 0;
  if (aprPct === 0) return round2(principal / termMonths);
  const r = aprPct / 100 / 12;
  return round2((principal * r) / (1 - Math.pow(1 + r, -termMonths)));
}

export function totalInterest(
  price: number,
  downPayment: number,
  aprPct: number,
  termMonths: number,
): number {
  const principal = Math.max(0, price - downPayment);
  const pmt = monthlyPayment(price, downPayment, aprPct, termMonths);
  return round2(Math.max(0, pmt * termMonths - principal));
}

/** Effective combined MPG, weighted by city/highway split if present. */
export function effectiveMpg(car: CarComparisonItem): number | undefined {
  const { cityPercent, highwayPercent, cityMpg, highwayMpg, combinedMpg } = car;
  if (cityMpg && highwayMpg) {
    const cityFrac = clamp(cityPercent, 0, 100) / 100;
    const hwyFrac = clamp(highwayPercent, 0, 100) / 100;
    const totalFrac = cityFrac + hwyFrac;
    if (totalFrac === 0) return combinedMpg;
    // Harmonic mean weighted by miles in each mode.
    // gallons = miles_city/cityMpg + miles_hwy/hwyMpg, mpg = miles / gallons
    const gallonsPerMile = cityFrac / cityMpg + hwyFrac / highwayMpg;
    if (gallonsPerMile === 0) return combinedMpg;
    return totalFrac / gallonsPerMile;
  }
  return combinedMpg;
}

/**
 * Total fuel spend over ownership years, with annual fuel inflation.
 * Returns 0 if MPG can't be determined.
 */
export function computedFuelCost(car: CarComparisonItem): number {
  const mpg = effectiveMpg(car);
  if (!mpg || mpg <= 0) return 0;
  const gallonsPerYear = car.annualMileage / mpg;
  const baseAnnual = gallonsPerYear * car.gasPrice;
  const infl = (car.fuelInflationPct || 0) / 100;
  let total = 0;
  for (let y = 0; y < car.ownershipYears; y++) {
    total += baseAnnual * Math.pow(1 + infl, y);
  }
  return round2(total);
}

export function computedFinancingCost(car: CarComparisonItem): number {
  return totalInterest(car.price, car.downPayment, car.apr, car.loanTermMonths);
}

/**
 * The "ownership cost" / TCO: depreciation + taxes/fees + financing interest +
 * fuel + insurance + repairs + maintenance.
 *
 * Depreciation (not full purchase price) represents the economic cost of
 * the car itself; financing here is *interest only*, not loan payments,
 * so we don't double-count principal.
 */
export function totalOwnershipCost(car: CarComparisonItem): number {
  return (
    resolveCost(car.depreciation) +
    resolveCost(car.taxesFees) +
    resolveCost(car.financing) +
    resolveCost(car.fuel) +
    resolveCost(car.insurance) +
    resolveCost(car.repairs) +
    resolveCost(car.maintenance)
  );
}

export type CashFlow = {
  monthlyPayment: number;
  totalLoanPaid: number;
  upfront: number;
  totalOutOfPocket: number;
};

/** Cash flow / payment burden — separate from economic cost. */
export function cashFlow(car: CarComparisonItem): CashFlow {
  const pmt = monthlyPayment(
    car.price,
    car.downPayment,
    car.apr,
    car.loanTermMonths,
  );
  const totalLoan = round2(pmt * car.loanTermMonths);
  return {
    monthlyPayment: pmt,
    totalLoanPaid: totalLoan,
    upfront: round2(car.downPayment + resolveCost(car.taxesFees)),
    totalOutOfPocket: round2(car.downPayment + totalLoan),
  };
}

/**
 * "Real monthly cost" — what the car actually costs per month while you own it,
 * as cash outflow:
 *   loan payment (covers principal + interest)
 *   + 1/N of the operating costs spread over ownershipYears * 12 months
 *
 * Operating costs = fuel + insurance + maintenance + repairs + taxes/fees.
 * Depreciation isn't here (it's economic, not cash) and financing isn't either
 * (already inside the loan payment).
 */
export function realMonthlyCost(car: CarComparisonItem): number {
  const { monthlyPayment: pmt } = cashFlow(car);
  const operating =
    resolveCost(car.fuel) +
    resolveCost(car.insurance) +
    resolveCost(car.maintenance) +
    resolveCost(car.repairs) +
    resolveCost(car.taxesFees);
  const months = Math.max(1, car.ownershipYears * 12);
  return round2(pmt + operating / months);
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

/**
 * Recompute the *computed* fields on a car. Manual overrides and imported
 * values that the user has chosen to keep are left alone; only fields whose
 * source is "computed" are refreshed.
 */
export function recomputeDerived(car: CarComparisonItem): CarComparisonItem {
  const next = { ...car };
  if (next.financing.source === "computed") {
    next.financing = { ...next.financing, value: computedFinancingCost(next) };
  }
  if (next.fuel.source === "computed") {
    next.fuel = { ...next.fuel, value: computedFuelCost(next) };
  }
  return next;
}

export type DeltaRow = {
  label: string;
  key: string;
  value: number; // car - baseline
};

/** Delta breakdown of `car` relative to `baseline` (positive = car costs more). */
export function deltaBreakdown(
  car: CarComparisonItem,
  baseline: CarComparisonItem,
): { rows: DeltaRow[]; total: number } {
  const rows: DeltaRow[] = [
    {
      key: "depreciation",
      label: "Depreciation",
      value: resolveCost(car.depreciation) - resolveCost(baseline.depreciation),
    },
    {
      key: "financing",
      label: "Financing",
      value: resolveCost(car.financing) - resolveCost(baseline.financing),
    },
    {
      key: "fuel",
      label: "Fuel",
      value: resolveCost(car.fuel) - resolveCost(baseline.fuel),
    },
    {
      key: "insurance",
      label: "Insurance",
      value: resolveCost(car.insurance) - resolveCost(baseline.insurance),
    },
    {
      key: "maintenance",
      label: "Maintenance",
      value: resolveCost(car.maintenance) - resolveCost(baseline.maintenance),
    },
    {
      key: "repairs",
      label: "Repairs",
      value: resolveCost(car.repairs) - resolveCost(baseline.repairs),
    },
    {
      key: "taxesFees",
      label: "Taxes & fees",
      value: resolveCost(car.taxesFees) - resolveCost(baseline.taxesFees),
    },
  ];
  const total = rows.reduce((s, r) => s + r.value, 0);
  return { rows, total };
}

export function totalMiles(car: CarComparisonItem): number {
  return car.annualMileage * car.ownershipYears;
}
