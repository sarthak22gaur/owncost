import type { CarComparisonItem } from "@/types/car";
import { deltaBreakdown, totalMiles, totalOwnershipCost } from "@/lib/calculations";
import { formatMoney, formatSignedMoney } from "@/lib/formatting";
import { Card, CardBody, CardHeader } from "./ui";

type Props = {
  cars: CarComparisonItem[];
  baselineId?: string;
  onChangeBaseline: (id: string) => void;
  comparisonId?: string;
  onChangeComparison: (id: string) => void;
};

export function DeltaBreakdown({
  cars,
  baselineId,
  onChangeBaseline,
  comparisonId,
  onChangeComparison,
}: Props) {
  const baseline = cars.find((c) => c.id === baselineId) ?? cars[0];
  const comparison =
    cars.find((c) => c.id === comparisonId && c.id !== baseline?.id) ??
    cars.find((c) => c.id !== baseline?.id);

  if (!baseline || !comparison) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Decision breakdown</h2>
        </CardHeader>
        <CardBody className="text-sm text-[color:var(--color-muted)]">
          Add at least 2 cars to see a delta breakdown.
        </CardBody>
      </Card>
    );
  }

  const { rows, total } = deltaBreakdown(comparison, baseline);
  const sortedRows = [...rows].sort(
    (a, b) => Math.abs(b.value) - Math.abs(a.value),
  );

  const months = baseline.ownershipYears * 12;
  const miles = Math.max(
    1,
    Math.max(totalMiles(baseline), totalMiles(comparison)),
  );
  const days = baseline.ownershipYears * 365;

  const direction =
    total > 0
      ? `costs about ${formatMoney(Math.abs(total))} more`
      : total < 0
        ? `costs about ${formatMoney(Math.abs(total))} less`
        : "costs the same";

  const tcoBaseline = totalOwnershipCost(baseline);
  const tcoComparison = totalOwnershipCost(comparison);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold">Decision breakdown</h2>
          <p className="text-xs text-[color:var(--color-muted)]">
            Where does the cost difference come from?
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Picker
            label="Baseline"
            value={baseline.id}
            options={cars}
            onChange={onChangeBaseline}
          />
          <Picker
            label="vs."
            value={comparison.id}
            options={cars.filter((c) => c.id !== baseline.id)}
            onChange={onChangeComparison}
          />
        </div>
      </CardHeader>
      <CardBody className="flex flex-col gap-4">
        <p className="text-sm">
          <span className="font-semibold">{comparison.name}</span> {direction}{" "}
          over {baseline.ownershipYears} years vs.{" "}
          <span className="font-semibold">{baseline.name}</span>.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Mini label="Per month" value={formatSignedMoney(total / months, 2)} />
          <Mini label="Per day" value={formatSignedMoney(total / days, 2)} />
          <Mini
            label="Per mile"
            value={formatSignedMoney(total / miles, 2)}
            hint="based on total miles driven over ownership"
          />
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold">Main drivers</h3>
          <ul className="flex flex-col gap-1.5">
            {sortedRows.map((r) => (
              <li
                key={r.key}
                className="flex items-center justify-between gap-2 rounded-md border border-[color:var(--color-border)] bg-white px-3 py-2 text-sm"
              >
                <span className="text-[color:var(--color-foreground)]">{r.label}</span>
                <DeltaBar value={r.value} maxAbs={maxAbs(rows)} />
                <span
                  className={
                    r.value > 0
                      ? "tabular-nums font-medium text-[color:var(--color-bad)]"
                      : r.value < 0
                        ? "tabular-nums font-medium text-[color:var(--color-good)]"
                        : "tabular-nums"
                  }
                >
                  {formatSignedMoney(r.value)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-md bg-zinc-50 p-3 text-sm sm:grid-cols-3">
          <Mini label={`${baseline.name} TCO`} value={formatMoney(tcoBaseline)} />
          <Mini label={`${comparison.name} TCO`} value={formatMoney(tcoComparison)} />
          <Mini label="Delta" value={formatSignedMoney(total)} />
        </div>
      </CardBody>
    </Card>
  );
}

function maxAbs(rows: { value: number }[]) {
  return Math.max(1, ...rows.map((r) => Math.abs(r.value)));
}

function DeltaBar({ value, maxAbs }: { value: number; maxAbs: number }) {
  const pct = (Math.abs(value) / maxAbs) * 100;
  const positive = value > 0;
  return (
    <div className="relative mx-3 h-1.5 flex-1 max-w-[260px] overflow-hidden rounded-full bg-zinc-100">
      <div
        className={
          positive
            ? "absolute left-1/2 top-0 h-full bg-rose-400/70"
            : "absolute right-1/2 top-0 h-full bg-emerald-400/70"
        }
        style={{ width: `${pct / 2}%` }}
      />
      <div className="absolute left-1/2 top-0 h-full w-px bg-zinc-300" />
    </div>
  );
}

function Picker({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: CarComparisonItem[];
  onChange: (id: string) => void;
}) {
  return (
    <label className="flex items-center gap-1.5 text-xs text-[color:var(--color-muted)]">
      <span className="uppercase tracking-wide">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-[color:var(--color-border)] bg-white px-2 py-1 text-sm text-[color:var(--color-foreground)]"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Mini({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] font-semibold uppercase tracking-wide text-[color:var(--color-muted)]">
        {label}
      </span>
      <span className="text-base font-semibold tabular-nums">{value}</span>
      {hint && <span className="text-[10px] text-[color:var(--color-muted)]">{hint}</span>}
    </div>
  );
}
