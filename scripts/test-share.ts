import { encodeShare, decodeShare } from "../src/lib/share";
import { demoCars, demoGlobal } from "../src/lib/seed";

const original = {
  cars: demoCars(),
  baselineId: "demo-elantra",
  global: demoGlobal(),
};

const encoded = encodeShare(original);
console.log("Encoded length:", encoded.length, "chars");
console.log("URL-safe?", /^[A-Za-z0-9_-]+$/.test(encoded));

const decoded = decodeShare(encoded);
if (!decoded) {
  console.error("FAIL: decode returned null");
  process.exit(1);
}

const matches =
  decoded.cars.length === original.cars.length &&
  decoded.baselineId === original.baselineId &&
  decoded.global.annualMileage === original.global.annualMileage &&
  decoded.cars[0].name === original.cars[0].name &&
  decoded.cars[1].depreciation.value === original.cars[1].depreciation.value;

if (!matches) {
  console.error("FAIL: roundtrip mismatch");
  console.error("decoded:", JSON.stringify(decoded, null, 2));
  process.exit(1);
}

console.log(
  "Roundtrip OK — 2 cars + global encoded to",
  encoded.length,
  "chars",
);
console.log("Sample URL would be:");
console.log(`https://owncost.example.com/?s=${encoded.slice(0, 60)}…`);
