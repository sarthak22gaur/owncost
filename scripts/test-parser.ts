import { parseReport } from "../src/lib/parser";

const sample = `2026 Hyundai Sonata Cost to Own
True Cost to Own

$46,674*

Total Cash Price

$30,751
Ownership Costs: 5-Year Total

Depreciation

$13,959

Taxes & Fees

$3,356

Financing

$5,472

Fuel

$11,877

Insurance

$7,014

Repairs

$670

Maintenance

$4,326

Selected Model: 2026 Sonata Sedan SE 4dr Sedan (2.5L 4cyl 8A)`;

const out = parseReport(sample);
console.log(JSON.stringify(out, null, 2));

const expected: Record<string, number | string | undefined> = {
  year: 2026,
  make: "Hyundai",
  model: "Sonata",
  totalCostToOwn: 46674,
  totalCashPrice: 30751,
  depreciation: 13959,
  taxesFees: 3356,
  financing: 5472,
  fuel: 11877,
  insurance: 7014,
  repairs: 670,
  maintenance: 4326,
};

let failed = 0;
for (const [k, v] of Object.entries(expected)) {
  const actual = (out as Record<string, unknown>)[k];
  if (actual !== v) {
    console.error(`FAIL: ${k} expected ${v} got ${actual}`);
    failed++;
  }
}
if (failed === 0) console.log("\nALL PARSER ASSERTIONS PASS");
else process.exit(1);
