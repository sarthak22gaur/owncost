export type CostSource = "imported" | "computed" | "manual";

export type CostField = {
  value: number;
  source: CostSource;
  /** Imported value from a parsed report, kept so we can fall back to it. */
  importedValue?: number;
  /** Manual override the user typed. */
  manualValue?: number;
};

export type CarComparisonItem = {
  id: string;
  name: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;

  /** Negotiated/MSRP price used for the loan principal. */
  price: number;
  /** Total cash price as imported (out-the-door incl. taxes/fees), informational. */
  totalCashPrice?: number;

  downPayment: number;
  apr: number;
  loanTermMonths: number;

  ownershipYears: number;

  // Driving / fuel
  annualMileage: number;
  cityPercent: number;
  highwayPercent: number;
  cityMpg?: number;
  highwayMpg?: number;
  combinedMpg?: number;
  gasPrice: number;
  fuelInflationPct: number;

  // Cost categories
  depreciation: CostField;
  taxesFees: CostField;
  insurance: CostField;
  repairs: CostField;
  maintenance: CostField;
  fuel: CostField;
  financing: CostField;

  importedRawText?: string;
};

export type GlobalAssumptions = {
  annualMileage: number;
  gasPrice: number;
  ownershipYears: number;
};

export const DEFAULT_GLOBAL: GlobalAssumptions = {
  annualMileage: 15000,
  gasPrice: 4.5,
  ownershipYears: 5,
};

export type ComparisonState = {
  cars: CarComparisonItem[];
  /** id of the car used as the baseline for the delta panel. */
  baselineId?: string;
  /** Shared driving/financing assumptions. A per-car field is considered
   *  "overridden" when it differs from the corresponding global value. */
  global: GlobalAssumptions;
};
