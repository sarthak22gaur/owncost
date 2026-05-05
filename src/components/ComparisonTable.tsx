import * as React from "react";
import type { CarComparisonItem } from "@/types/car";
import {
  cashFlow,
  effectiveMpg,
  realMonthlyCost,
  resolveCost,
  totalOwnershipCost,
  totalInterest,
} from "@/lib/calculations";
import { formatMoney, formatInt, formatMpg, formatPercent } from "@/lib/formatting";
import { Card, CardBody, CardHeader, Tooltip, InfoIcon } from "./ui";

type Row = {
  label: string;
  tooltip?: string;
  /** When true, the highest value wins (e.g. MPG). Defaults to lowest-wins. */
  higherIsBetter?: boolean;
  /** When true, this row has no notion of a winner — don't highlight. */
  noWinner?: boolean;
  format: (n: number) => string;
  value: (c: CarComparisonItem) => number;
  group?: string;
  emphasize?: boolean;
};

const ROWS: Row[] = [
  { group: "Pricing", label: "Total cash price", format: formatMoney, value: (c) => c.totalCashPrice ?? c.price },
  { group: "Pricing", label: "Loan principal", format: formatMoney, value: (c) => Math.max(0, c.price - c.downPayment) },
  { group: "Pricing", label: "Down payment", format: formatMoney, value: (c) => c.downPayment, noWinner: true },
  {
    group: "Financing",
    label: "APR",
    format: (n) => formatPercent(n, 2),
    value: (c) => c.apr,
  },
  {
    group: "Financing",
    label: "Loan term",
    format: (n) => `${n} mo`,
    value: (c) => c.loanTermMonths,
    noWinner: true,
  },
  {
    group: "Financing",
    label: "Monthly payment",
    format: (n) => formatMoney(n, 2),
    value: (c) => cashFlow(c).monthlyPayment,
    tooltip: "Loan payment only.",
  },
  {
    group: "Financing",
    label: "Real monthly cost",
    format: (n) => formatMoney(n, 2),
    value: (c) => realMonthlyCost(c),
    tooltip:
      "Loan payment + (fuel + insurance + maintenance + repairs + taxes) divided over the ownership period. The actual cash burn per month.",
    emphasize: true,
  },
  {
    group: "Financing",
    label: "Total interest",
    format: formatMoney,
    value: (c) => totalInterest(c.price, c.downPayment, c.apr, c.loanTermMonths),
    tooltip: "Interest paid over the loan term.",
  },
  {
    group: "Financing",
    label: "Total loan paid",
    format: formatMoney,
    value: (c) => cashFlow(c).totalLoanPaid,
    tooltip: "Sum of all monthly payments. Cash flow, not economic cost.",
  },
  { group: "Driving", label: "Annual mileage", format: formatInt, value: (c) => c.annualMileage, noWinner: true },
  {
    group: "Driving",
    label: "Effective MPG",
    format: (n) => formatMpg(n),
    value: (c) => effectiveMpg(c) ?? 0,
    higherIsBetter: true,
  },
  {
    group: "Ownership cost",
    label: "Depreciation",
    format: formatMoney,
    value: (c) => resolveCost(c.depreciation),
    tooltip: "Estimated lost value over the ownership period.",
  },
  {
    group: "Ownership cost",
    label: "Financing (interest)",
    format: formatMoney,
    value: (c) => resolveCost(c.financing),
    tooltip: "Interest only — not full loan payments.",
  },
  {
    group: "Ownership cost",
    label: "Fuel",
    format: formatMoney,
    value: (c) => resolveCost(c.fuel),
  },
  {
    group: "Ownership cost",
    label: "Insurance",
    format: formatMoney,
    value: (c) => resolveCost(c.insurance),
  },
  {
    group: "Ownership cost",
    label: "Maintenance",
    format: formatMoney,
    value: (c) => resolveCost(c.maintenance),
  },
  {
    group: "Ownership cost",
    label: "Repairs",
    format: formatMoney,
    value: (c) => resolveCost(c.repairs),
  },
  {
    group: "Ownership cost",
    label: "Taxes & fees",
    format: formatMoney,
    value: (c) => resolveCost(c.taxesFees),
  },
  {
    group: "Total",
    label: "Total ownership cost",
    format: formatMoney,
    value: (c) => totalOwnershipCost(c),
    tooltip: "Sum of all ownership cost categories. The economic cost of running this car for the ownership period.",
    emphasize: true,
  },
];

type Props = { cars: CarComparisonItem[] };

export function ComparisonTable({ cars }: Props) {
  if (cars.length === 0) {
    return (
      <Card>
        <CardBody className="text-sm text-[color:var(--color-muted)]">
          Add a car to start comparing.
        </CardBody>
      </Card>
    );
  }

  // Group rows by `group`.
  const groups: Array<{ name: string; rows: Row[] }> = [];
  for (const r of ROWS) {
    const last = groups[groups.length - 1];
    const name = r.group ?? "";
    if (!last || last.name !== name) groups.push({ name, rows: [r] });
    else last.rows.push(r);
  }

  // Per row: compute the winner. Skipped if the row has no winner concept
  // (e.g. annual mileage) or if every car has the same value (a tie isn't
  // interesting to highlight).
  const bestByRow = new Map<Row, number>();
  for (const r of ROWS) {
    if (r.noWinner) continue;
    const values = cars.map((c) => r.value(c));
    if (values.every((v) => v === values[0])) continue;
    bestByRow.set(
      r,
      r.higherIsBetter ? Math.max(...values) : Math.min(...values),
    );
  }

  const totalRow = ROWS.find((r) => r.label === "Total ownership cost")!;
  const totals = cars.map((c) => totalRow.value(c));
  const cheapestTotal = Math.min(...totals);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Side-by-side comparison</h2>
          <p className="text-xs text-[color:var(--color-muted)]">
            Best value in each row is highlighted (lowest cost, highest MPG).
            Final row is the headline TCO.
          </p>
        </div>
      </CardHeader>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-[color:var(--color-muted)]">
              <th className="sticky left-0 z-10 w-40 bg-zinc-50 px-3 py-3 font-semibold sm:w-56 sm:px-4">
                Row
              </th>
              {cars.map((c, idx) => {
                const total = totals[idx];
                const isWinner = total === cheapestTotal && cars.length > 1;
                const delta = total - cheapestTotal;
                return (
                  <th
                    key={c.id}
                    className="px-3 py-3 align-bottom font-semibold text-[color:var(--color-foreground)] sm:px-4"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm">{c.name}</span>
                      <span className="text-[10px] font-normal text-[color:var(--color-muted)]">
                        {isWinner
                          ? "Cheapest TCO"
                          : `+${formatMoney(delta)} vs cheapest`}
                      </span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <React.Fragment key={g.name}>
                <tr>
                  <td
                    colSpan={cars.length + 1}
                    className="border-t border-[color:var(--color-border)] bg-zinc-50/50 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--color-muted)]"
                  >
                    {g.name}
                  </td>
                </tr>
                {g.rows.map((r) => {
                  const best = bestByRow.get(r);
                  return (
                    <tr
                      key={r.label}
                      className={
                        r.emphasize
                          ? "border-t border-[color:var(--color-border)] bg-teal-50/40 font-semibold"
                          : "border-t border-[color:var(--color-border)]"
                      }
                    >
                      <td className="sticky left-0 z-[1] bg-[color:var(--color-surface)] px-3 py-2.5 sm:px-4">
                        <span className="flex items-center gap-1">
                          {r.label}
                          {r.tooltip && (
                            <Tooltip content={r.tooltip}>
                              <InfoIcon />
                            </Tooltip>
                          )}
                        </span>
                      </td>
                      {cars.map((c) => {
                        const v = r.value(c);
                        const isBest =
                          best !== undefined && v === best && cars.length > 1;
                        return (
                          <td
                            key={c.id}
                            className={
                              isBest
                                ? "px-3 py-2.5 tabular-nums text-[color:var(--color-good)] sm:px-4"
                                : "px-3 py-2.5 tabular-nums sm:px-4"
                            }
                          >
                            <span className="inline-flex items-center gap-1">
                              {r.format(v)}
                              {isBest && (
                                <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-emerald-700">
                                  best
                                </span>
                              )}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
