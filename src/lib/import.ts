import type { CarComparisonItem, GlobalAssumptions } from "@/types/car";
import type { ParsedReport } from "./parser";
import {
  computedFinancingCost,
  computedFuelCost,
  makeImportedField,
} from "./calculations";

export function newId(): string {
  return `car-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36)}`;
}

/** A blank car with sensible defaults so the user can start from scratch. */
export function blankCar(
  global: GlobalAssumptions,
  name = "New car",
): CarComparisonItem {
  const car: CarComparisonItem = {
    id: newId(),
    name,
    price: 0,
    downPayment: 0,
    apr: 0,
    loanTermMonths: 60,
    ownershipYears: global.ownershipYears,
    annualMileage: global.annualMileage,
    cityPercent: 45,
    highwayPercent: 55,
    cityMpg: undefined,
    highwayMpg: undefined,
    combinedMpg: 30,
    gasPrice: global.gasPrice,
    fuelInflationPct: 3,
    depreciation: { value: 0, source: "manual" },
    taxesFees: { value: 0, source: "manual" },
    insurance: { value: 0, source: "manual" },
    repairs: { value: 0, source: "manual" },
    maintenance: { value: 0, source: "manual" },
    fuel: { value: 0, source: "computed" },
    financing: { value: 0, source: "computed" },
  };
  car.fuel = { ...car.fuel, value: computedFuelCost(car) };
  car.financing = { ...car.financing, value: computedFinancingCost(car) };
  return car;
}

/**
 * Convert a parsed report into a CarComparisonItem. Imported cost values are
 * preserved; financing and fuel are switched to computed (since user
 * customizations of mileage/APR should drive those).
 */
export function carFromParsed(
  parsed: ParsedReport,
  rawText: string,
  global: GlobalAssumptions,
): CarComparisonItem {
  const headerName = [parsed.year, parsed.make, parsed.model, parsed.trim]
    .filter(Boolean)
    .join(" ");
  const car: CarComparisonItem = {
    id: newId(),
    name: headerName || "Imported car",
    year: parsed.year,
    make: parsed.make,
    model: parsed.model,
    trim: parsed.trim,
    price: parsed.totalCashPrice ?? 0,
    totalCashPrice: parsed.totalCashPrice,
    downPayment: 0,
    apr: 0,
    loanTermMonths: 60,
    ownershipYears: global.ownershipYears,
    annualMileage: parsed.annualMileage ?? global.annualMileage,
    cityPercent: 45,
    highwayPercent: 55,
    cityMpg: undefined,
    highwayMpg: undefined,
    combinedMpg: 30,
    gasPrice: global.gasPrice,
    fuelInflationPct: 3,
    depreciation: parsed.depreciation !== undefined
      ? makeImportedField(parsed.depreciation)
      : { value: 0, source: "manual" },
    taxesFees: parsed.taxesFees !== undefined
      ? makeImportedField(parsed.taxesFees)
      : { value: 0, source: "manual" },
    insurance: parsed.insurance !== undefined
      ? makeImportedField(parsed.insurance)
      : { value: 0, source: "manual" },
    repairs: parsed.repairs !== undefined
      ? makeImportedField(parsed.repairs)
      : { value: 0, source: "manual" },
    maintenance: parsed.maintenance !== undefined
      ? makeImportedField(parsed.maintenance)
      : { value: 0, source: "manual" },
    fuel: {
      value: 0,
      source: "computed",
      importedValue: parsed.fuel,
    },
    financing: {
      value: 0,
      source: "computed",
      importedValue: parsed.financing,
    },
    importedRawText: rawText,
  };
  car.fuel = { ...car.fuel, value: computedFuelCost(car) };
  car.financing = { ...car.financing, value: computedFinancingCost(car) };
  return car;
}

export function duplicateCar(car: CarComparisonItem): CarComparisonItem {
  return { ...car, id: newId(), name: `${car.name} (copy)` };
}
