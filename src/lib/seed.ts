import type { CarComparisonItem, GlobalAssumptions } from "@/types/car";
import {
  computedFinancingCost,
  computedFuelCost,
} from "./calculations";
import { makeComputedField, makeImportedField } from "./calculations";

function elantra(): CarComparisonItem {
  const car: CarComparisonItem = {
    id: "demo-elantra",
    name: "2026 Hyundai Elantra SE Gas",
    year: 2026,
    make: "Hyundai",
    model: "Elantra",
    trim: "SE Gas",
    price: 24480,
    totalCashPrice: 25944,
    downPayment: 5000,
    apr: 2.99,
    loanTermMonths: 60,
    ownershipYears: 5,
    annualMileage: 15000,
    cityPercent: 45,
    highwayPercent: 55,
    cityMpg: 31,
    highwayMpg: 40,
    combinedMpg: 35,
    gasPrice: 4.5,
    fuelInflationPct: 3,
    depreciation: makeImportedField(10391),
    taxesFees: makeImportedField(2897),
    insurance: makeImportedField(7239),
    repairs: makeImportedField(670),
    maintenance: makeImportedField(3467),
    fuel: { value: 0, source: "computed", importedValue: 10864 },
    financing: { value: 0, source: "computed", importedValue: 4617 },
  };
  car.fuel = { ...car.fuel, value: computedFuelCost(car) };
  car.financing = { ...car.financing, value: computedFinancingCost(car) };
  return car;
}

function sonata(): CarComparisonItem {
  const car: CarComparisonItem = {
    id: "demo-sonata",
    name: "2026 Hyundai Sonata SE Gas",
    year: 2026,
    make: "Hyundai",
    model: "Sonata",
    trim: "SE Gas",
    price: 29065,
    totalCashPrice: 30751,
    downPayment: 5000,
    apr: 0.99,
    loanTermMonths: 60,
    ownershipYears: 5,
    annualMileage: 15000,
    cityPercent: 45,
    highwayPercent: 55,
    cityMpg: 28,
    highwayMpg: 38,
    combinedMpg: 32,
    gasPrice: 4.5,
    fuelInflationPct: 3,
    depreciation: makeImportedField(13959),
    taxesFees: makeImportedField(3356),
    insurance: makeImportedField(7014),
    repairs: makeImportedField(670),
    maintenance: makeImportedField(4326),
    fuel: { value: 0, source: "computed", importedValue: 11877 },
    financing: { value: 0, source: "computed", importedValue: 5472 },
  };
  car.fuel = { ...car.fuel, value: computedFuelCost(car) };
  car.financing = { ...car.financing, value: computedFinancingCost(car) };
  return car;
}

// Re-export as a function so demo data is freshly computed if formulas change.
export function demoCars(): CarComparisonItem[] {
  // Avoid unused-import false positive for makeComputedField in some builds.
  void makeComputedField;
  return [elantra(), sonata()];
}

export function demoGlobal(): GlobalAssumptions {
  return { annualMileage: 15000, gasPrice: 4.5, ownershipYears: 5 };
}
