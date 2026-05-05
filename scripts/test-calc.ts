import { demoCars } from "../src/lib/seed";
import {
  cashFlow,
  deltaBreakdown,
  effectiveMpg,
  realMonthlyCost,
  totalOwnershipCost,
} from "../src/lib/calculations";

const [elantra, sonata] = demoCars();

console.log("Elantra:");
console.log("  effective mpg:", effectiveMpg(elantra)?.toFixed(1));
console.log("  monthly payment:", cashFlow(elantra).monthlyPayment.toFixed(2));
console.log("  real monthly cost:", realMonthlyCost(elantra).toFixed(2));
console.log("  TCO:", totalOwnershipCost(elantra).toFixed(0));
console.log("  fuel:", elantra.fuel.value.toFixed(0));
console.log("  financing interest:", elantra.financing.value.toFixed(0));

console.log("\nSonata:");
console.log("  effective mpg:", effectiveMpg(sonata)?.toFixed(1));
console.log("  monthly payment:", cashFlow(sonata).monthlyPayment.toFixed(2));
console.log("  real monthly cost:", realMonthlyCost(sonata).toFixed(2));
console.log("  TCO:", totalOwnershipCost(sonata).toFixed(0));
console.log("  fuel:", sonata.fuel.value.toFixed(0));
console.log("  financing interest:", sonata.financing.value.toFixed(0));

const { rows, total } = deltaBreakdown(sonata, elantra);
console.log("\nDelta breakdown (Sonata vs Elantra):");
for (const r of rows) console.log(` ${r.label.padEnd(15)} ${r.value.toFixed(0)}`);
console.log("  TOTAL DELTA:", total.toFixed(0));
console.log("\nMonthly delta:", (total / 60).toFixed(2));
