/**
 * Parse a pasted Edmunds-style "Cost to Own" report into structured fields.
 *
 * Strategy: find each known label and look for the next $-prefixed (or
 * comma-separated) number that follows it on the same or a nearby line.
 * Labels are normalized (lowercase, & → and, whitespace collapsed) so we
 * can match minor variations.
 */

export type ParsedReport = {
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  totalCostToOwn?: number;
  totalCashPrice?: number;
  depreciation?: number;
  taxesFees?: number;
  financing?: number;
  fuel?: number;
  insurance?: number;
  repairs?: number;
  maintenance?: number;
  annualMileage?: number;
  warnings: string[];
};

const LABELS: Record<keyof Omit<ParsedReport, "warnings" | "year" | "make" | "model" | "trim">, string[]> = {
  totalCostToOwn: ["true cost to own", "total cost to own", "5-year cost to own", "5 year cost to own"],
  totalCashPrice: ["total cash price", "out the door price", "out-the-door price"],
  depreciation: ["depreciation"],
  taxesFees: ["taxes and fees", "taxes & fees", "taxes/fees", "taxes fees"],
  financing: ["financing", "interest"],
  fuel: ["fuel"],
  insurance: ["insurance"],
  repairs: ["repairs"],
  maintenance: ["maintenance"],
  annualMileage: [
    "miles driven per year",
    "annual mileage",
    "miles per year",
  ],
};

const COMMON_MAKES = new Set([
  "acura", "alfa romeo", "audi", "bmw", "buick", "cadillac", "chevrolet", "chevy", "chrysler", "dodge",
  "ford", "genesis", "gmc", "honda", "hyundai", "infiniti", "jaguar", "jeep", "kia", "land rover",
  "lexus", "lincoln", "lucid", "maserati", "mazda", "mercedes-benz", "mercedes", "mini", "mitsubishi",
  "nissan", "polestar", "porsche", "ram", "rivian", "subaru", "tesla", "toyota", "volkswagen", "vw", "volvo",
]);

function normalize(line: string): string {
  return line
    .toLowerCase()
    .replace(/&/g, "and")
    // Strip trim chars that show up after labels (e.g. "True Cost to Own®", "$46,674*", "Insurance:").
    .replace(/[®™*]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const NUMBER_RE = /\$?\s*([0-9]{1,3}(?:,[0-9]{3})+|[0-9]+(?:\.[0-9]+)?)/g;

function extractAllNumbers(s: string): number[] {
  const out: number[] = [];
  for (const m of s.matchAll(NUMBER_RE)) {
    const n = Number(m[1].replace(/,/g, ""));
    if (Number.isFinite(n)) out.push(n);
  }
  return out;
}

function extractNumber(s: string): number | undefined {
  const all = extractAllNumbers(s);
  return all[0];
}

/**
 * Walk through lines and try to match each label. For each label, the value
 * is the first number found on (a) the same line after the label, or (b) any
 * of the next few non-empty lines.
 *
 * Heuristic for breakdown tables: if the same-line tail contains 6 or more
 * numbers (e.g. "Insurance $1,308 $1,354 $1,401 $1,450 $1,501 $7,014" =
 * Year 1..5 + Total), prefer the LAST number — that's the 5-year total.
 */
function findValueForLabels(lines: string[], labels: string[]): number | undefined {
  for (let i = 0; i < lines.length; i++) {
    const norm = normalize(lines[i]);
    const matchedLabel = labels.find(
      (l) =>
        norm === l ||
        norm.startsWith(l + " ") ||
        norm.endsWith(" " + l) ||
        norm.includes(" " + l + " ") ||
        norm === l + ":",
    );
    if (!matchedLabel) continue;

    // Same line, after the label text. Use the normalized line so that
    // stripped chars (®, *, …) don't shift offsets.
    const idx = norm.indexOf(matchedLabel);
    const tail = norm.slice(idx + matchedLabel.length);
    const inline = extractAllNumbers(tail);
    if (inline.length >= 6) {
      // Looks like a "Year 1 Year 2 … Year 5 Total" breakdown row.
      return inline[inline.length - 1];
    }
    if (inline.length >= 1) return inline[0];

    // Look ahead a few lines.
    for (let j = i + 1; j < Math.min(lines.length, i + 5); j++) {
      const nxt = lines[j].trim();
      if (!nxt) continue;
      const nxtNorm = normalize(nxt);
      const isAnotherLabel = Object.values(LABELS).some((labelList) =>
        labelList.some((l) => nxtNorm === l || nxtNorm === l + ":"),
      );
      if (isAnotherLabel) break;
      const v = extractNumber(nxt);
      if (v !== undefined) return v;
    }
  }
  return undefined;
}

function findHeader(lines: string[]): { year?: number; make?: string; model?: string } {
  // Look for "<year> <make> <model> ..." in the first ~10 lines.
  for (const raw of lines.slice(0, 10)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/\b(19|20)\d{2}\b/);
    if (!m) continue;
    const year = Number(m[0]);
    const after = line.slice(line.indexOf(m[0]) + m[0].length).trim();
    if (!after) continue;
    const lowered = after.toLowerCase();
    // Find the longest matching make at the start of `after`.
    let make: string | undefined;
    let rest = after;
    for (const candidate of COMMON_MAKES) {
      if (lowered.startsWith(candidate + " ") || lowered === candidate) {
        if (!make || candidate.length > make.length) {
          make = candidate;
          rest = after.slice(candidate.length).trim();
        }
      }
    }
    if (!make) continue;
    // The next word(s) before "Cost to Own" or end is the model.
    const stop = rest.toLowerCase().indexOf("cost to own");
    const modelChunk = (stop === -1 ? rest : rest.slice(0, stop)).trim();
    const model = modelChunk.split(/\s+/)[0] || undefined;
    return {
      year,
      make: titleCase(make),
      model: model ? titleCase(model) : undefined,
    };
  }
  return {};
}

function findTrim(lines: string[]): string | undefined {
  for (const raw of lines) {
    const m = raw.match(/Selected\s+Model\s*:\s*(.+)/i);
    if (m) return m[1].trim();
  }
  return undefined;
}

function findAnnualMileage(lines: string[]): number | undefined {
  for (const raw of lines) {
    const m = raw.match(/([0-9]{1,3}(?:,[0-9]{3})+|[0-9]{4,6})\s*miles?\s*(?:driven\s*)?per\s*year/i);
    if (m) {
      const n = Number(m[1].replace(/,/g, ""));
      if (Number.isFinite(n)) return n;
    }
  }
  return undefined;
}

function titleCase(s: string): string {
  return s
    .split(/\s+/)
    .map((w) =>
      w.length === 0
        ? w
        : w[0].toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join(" ");
}

export function parseReport(text: string): ParsedReport {
  const warnings: string[] = [];
  const lines = text.split(/\r?\n/);

  const header = findHeader(lines);
  const trim = findTrim(lines);
  const annualMileage = findAnnualMileage(lines);

  const result: ParsedReport = {
    ...header,
    trim,
    annualMileage,
    warnings,
  };

  (Object.keys(LABELS) as Array<keyof typeof LABELS>).forEach((key) => {
    if (key === "annualMileage") return; // handled above
    const val = findValueForLabels(lines, LABELS[key]);
    if (val !== undefined) {
      result[key] = val;
    }
  });

  // Sanity: at least one cost field should match.
  const anyCost =
    result.depreciation !== undefined ||
    result.fuel !== undefined ||
    result.insurance !== undefined ||
    result.maintenance !== undefined ||
    result.repairs !== undefined ||
    result.taxesFees !== undefined ||
    result.financing !== undefined ||
    result.totalCostToOwn !== undefined;
  if (!anyCost) {
    warnings.push(
      "Couldn't find any cost categories in the pasted text. Double-check that this is a Cost to Own report.",
    );
  }
  if (!header.year || !header.make) {
    warnings.push(
      "Couldn't detect year/make/model from the header — you can fill those in manually after import.",
    );
  }

  return result;
}
