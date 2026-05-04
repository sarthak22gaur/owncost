import { parseReport } from "../src/lib/parser";

const sample = `2026 Hyundai Sonata Cost to Own
More about the 2026 Sonata
More about the 2026 Sonata
Total 5-Year Ownership Costs
Select Model
Near ZIP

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
Ownership Costs: 5-Year Breakdown
Selected Model: 2026 Sonata Sedan SE 4dr Sedan (2.5L 4cyl 8A)
Ownership Costs: 5-Year Breakdown    Year 1    Year 2    Year 3    Year 4    Year 5    Total
Insurance    $1,308    $1,354    $1,401    $1,450    $1,501    $7,014
Maintenance    $330    $543    $425    $986    $2,042    $4,326
Repairs    $0    $0    $0    $0    $670    $670
Taxes & Fees    $2,587    $210    $198    $187    $174    $3,356
Financing    $1,874    $1,512    $1,124    $706    $256    $5,472
Depreciation    $6,475    $1,822    $1,724    $2,023    $1,915    $13,959
Fuel    $2,237    $2,304    $2,373    $2,445    $2,518    $11,877
True Cost to Own®    $14,811    $7,745    $7,245    $7,797    $9,076    $46,674

*Based on a 5-year estimate with 15,000 miles driven per year.`;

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
  annualMileage: 15000,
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
