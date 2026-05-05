import * as React from "react";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Field,
  NumberInput,
  TextInput,
  Divider,
  Tooltip,
  InfoIcon,
} from "./ui";
import { CostFieldInput } from "./CostFieldInput";
import type { CarComparisonItem, CostField, GlobalAssumptions } from "@/types/car";
import {
  cashFlow,
  computedFinancingCost,
  computedFuelCost,
  effectiveMpg,
  realMonthlyCost,
  totalOwnershipCost,
} from "@/lib/calculations";
import { formatInt, formatMoney, formatMpg } from "@/lib/formatting";

type Props = {
  car: CarComparisonItem;
  global: GlobalAssumptions;
  onChange: (next: CarComparisonItem) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  isBaseline: boolean;
  onSetBaseline: () => void;
};

export function CarCard({
  car,
  global,
  onChange,
  onDuplicate,
  onDelete,
  isBaseline,
  onSetBaseline,
}: Props) {
  const [open, setOpen] = React.useState(true);

  const update = <K extends keyof CarComparisonItem>(
    key: K,
    value: CarComparisonItem[K],
  ) => onChange({ ...car, [key]: value });

  const updateCost = (key: keyof CarComparisonItem, next: CostField) =>
    onChange({ ...car, [key]: next });

  const computedFuel = computedFuelCost(car);
  const computedFin = computedFinancingCost(car);
  const cf = cashFlow(car);
  const tco = totalOwnershipCost(car);
  const mpg = effectiveMpg(car);
  const realMonthly = realMonthlyCost(car);
  const ownershipMonths = Math.max(1, car.ownershipYears * 12);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex w-full min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <input
              value={car.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full bg-transparent text-base font-semibold focus:outline-none focus:ring-1 focus:ring-[color:var(--color-accent)]/40 rounded-sm"
            />
            {isBaseline && <Badge tone="accent">Baseline</Badge>}
          </div>
          <div className="text-xs text-[color:var(--color-muted)]">
            {[car.year, car.make, car.model, car.trim]
              .filter(Boolean)
              .join(" · ") || "Unspecified vehicle"}
          </div>
        </div>
        <div className="flex flex-wrap gap-1">
          {!isBaseline && (
            <Button size="sm" variant="ghost" onClick={onSetBaseline}>
              Set baseline
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setOpen((o) => !o)}>
            {open ? "Collapse" : "Edit"}
          </Button>
          <Button size="sm" variant="ghost" onClick={onDuplicate}>
            Duplicate
          </Button>
          <Button size="sm" variant="danger" onClick={onDelete}>
            Delete
          </Button>
        </div>
      </CardHeader>

      <CardBody className="flex flex-col gap-5">
        <SummaryStrip
          tco={tco}
          monthly={cf.monthlyPayment}
          mpg={mpg}
          realMonthly={realMonthly}
        />

        {open && (
          <>
            <Section title="Vehicle">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Field label="Year">
                  <NumberInput
                    value={car.year ?? 0}
                    onValueChange={(n) => update("year", n || undefined)}
                  />
                </Field>
                <Field label="Make">
                  <TextInput
                    value={car.make ?? ""}
                    onChange={(e) => update("make", e.target.value || undefined)}
                  />
                </Field>
                <Field label="Model">
                  <TextInput
                    value={car.model ?? ""}
                    onChange={(e) => update("model", e.target.value || undefined)}
                  />
                </Field>
                <Field label="Trim">
                  <TextInput
                    value={car.trim ?? ""}
                    onChange={(e) => update("trim", e.target.value || undefined)}
                  />
                </Field>
              </div>
            </Section>

            <Section title="Pricing & financing">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Field
                  label="Price (loan principal)"
                  hint="Negotiated/MSRP price used as the loan basis."
                >
                  <NumberInput
                    prefix="$"
                    value={car.price}
                    onValueChange={(n) => update("price", n)}
                  />
                </Field>
                <Field label="Total cash price (OTD)" hint="Informational only.">
                  <NumberInput
                    prefix="$"
                    value={car.totalCashPrice ?? 0}
                    onValueChange={(n) =>
                      update("totalCashPrice", n || undefined)
                    }
                  />
                </Field>
                <Field label="Down payment">
                  <NumberInput
                    prefix="$"
                    value={car.downPayment}
                    onValueChange={(n) => update("downPayment", n)}
                  />
                </Field>
                <Field label="APR">
                  <NumberInput
                    suffix="%"
                    value={car.apr}
                    onValueChange={(n) => update("apr", n)}
                  />
                </Field>
                <Field label="Loan term">
                  <NumberInput
                    suffix="mo"
                    value={car.loanTermMonths}
                    onValueChange={(n) => update("loanTermMonths", n)}
                  />
                </Field>
                <Field label="Ownership years">
                  <NumberInput
                    suffix="yr"
                    value={car.ownershipYears}
                    onValueChange={(n) => update("ownershipYears", n)}
                  />
                  <MatchGlobalChip
                    current={car.ownershipYears}
                    target={global.ownershipYears}
                    label={`${global.ownershipYears} yr`}
                    onClick={() =>
                      update("ownershipYears", global.ownershipYears)
                    }
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs text-[color:var(--color-muted)] sm:grid-cols-3">
                <Stat label="Monthly payment" value={formatMoney(cf.monthlyPayment, 2)} />
                <Stat label="Total interest" value={formatMoney(computedFin)} />
                <Stat label="Total loan paid" value={formatMoney(cf.totalLoanPaid)} />
              </div>
            </Section>

            <Section title="Driving & fuel">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Field label="Annual mileage">
                  <NumberInput
                    suffix="mi/yr"
                    value={car.annualMileage}
                    onValueChange={(n) => update("annualMileage", n)}
                  />
                  <MatchGlobalChip
                    current={car.annualMileage}
                    target={global.annualMileage}
                    label={`${formatInt(global.annualMileage)} mi/yr`}
                    onClick={() =>
                      update("annualMileage", global.annualMileage)
                    }
                  />
                </Field>
                <Field label="City mix">
                  <NumberInput
                    suffix="%"
                    value={car.cityPercent}
                    onValueChange={(n) => {
                      onChange({
                        ...car,
                        cityPercent: n,
                        highwayPercent: Math.max(0, 100 - n),
                      });
                    }}
                  />
                </Field>
                <Field label="Highway mix">
                  <NumberInput
                    suffix="%"
                    value={car.highwayPercent}
                    onValueChange={(n) => {
                      onChange({
                        ...car,
                        highwayPercent: n,
                        cityPercent: Math.max(0, 100 - n),
                      });
                    }}
                  />
                </Field>
                <Field label="Gas price">
                  <NumberInput
                    prefix="$"
                    suffix="/gal"
                    value={car.gasPrice}
                    onValueChange={(n) => update("gasPrice", n)}
                  />
                  <MatchGlobalChip
                    current={car.gasPrice}
                    target={global.gasPrice}
                    label={`$${global.gasPrice.toFixed(2)}/gal`}
                    onClick={() => update("gasPrice", global.gasPrice)}
                  />
                </Field>
                <Field label="City MPG">
                  <NumberInput
                    value={car.cityMpg ?? 0}
                    onValueChange={(n) => update("cityMpg", n || undefined)}
                  />
                </Field>
                <Field label="Highway MPG">
                  <NumberInput
                    value={car.highwayMpg ?? 0}
                    onValueChange={(n) => update("highwayMpg", n || undefined)}
                  />
                </Field>
                <Field label="Combined MPG (fallback)">
                  <NumberInput
                    value={car.combinedMpg ?? 0}
                    onValueChange={(n) => update("combinedMpg", n || undefined)}
                  />
                </Field>
                <Field label="Fuel inflation/yr">
                  <NumberInput
                    suffix="%"
                    value={car.fuelInflationPct}
                    onValueChange={(n) => update("fuelInflationPct", n)}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs text-[color:var(--color-muted)] sm:grid-cols-3">
                <Stat label="Effective MPG" value={formatMpg(mpg)} />
                <Stat
                  label={`Computed ${car.ownershipYears}-yr fuel`}
                  value={formatMoney(computedFuel)}
                />
              </div>
            </Section>

            <Section
              title={`${car.ownershipYears}-year ownership costs`}
              right={
                <Tooltip content="Final values used to compute TCO. Each row can use the imported, computed, or manual value.">
                  <span className="flex items-center gap-1 text-xs text-[color:var(--color-muted)]">
                    sources <InfoIcon />
                  </span>
                </Tooltip>
              }
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <CostFieldInput
                  label="Depreciation"
                  field={car.depreciation}
                  onChange={(f) => updateCost("depreciation", f)}
                  tooltip="Estimated lost value over the ownership period."
                />
                <CostFieldInput
                  label="Financing (interest)"
                  field={car.financing}
                  computedValue={computedFin}
                  onChange={(f) => updateCost("financing", f)}
                  tooltip="Interest paid on the loan, not total loan payments."
                />
                <CostFieldInput
                  label="Fuel (monthly)"
                  field={car.fuel}
                  computedValue={computedFuel}
                  onChange={(f) => updateCost("fuel", f)}
                  tooltip="Monthly fuel spend. Stored as a total over the ownership period."
                  displayDivisor={ownershipMonths}
                  displaySuffix="/mo"
                />
                <CostFieldInput
                  label="Insurance (monthly)"
                  field={car.insurance}
                  onChange={(f) => updateCost("insurance", f)}
                  tooltip="Monthly insurance premium. Stored as a total over the ownership period."
                  displayDivisor={ownershipMonths}
                  displaySuffix="/mo"
                />
                <CostFieldInput
                  label="Maintenance (monthly)"
                  field={car.maintenance}
                  onChange={(f) => updateCost("maintenance", f)}
                  tooltip="Monthly maintenance budget. Stored as a total over the ownership period."
                  displayDivisor={ownershipMonths}
                  displaySuffix="/mo"
                />
                <CostFieldInput
                  label="Repairs"
                  field={car.repairs}
                  onChange={(f) => updateCost("repairs", f)}
                />
                <CostFieldInput
                  label="Taxes & fees"
                  field={car.taxesFees}
                  onChange={(f) => updateCost("taxesFees", f)}
                />
              </div>
            </Section>
          </>
        )}
      </CardBody>
    </Card>
  );
}

function Section({
  title,
  right,
  children,
}: {
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        {right}
      </div>
      <Divider />
      {children}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] uppercase tracking-wide">{label}</span>
      <span className="text-sm text-[color:var(--color-foreground)]">{value}</span>
    </div>
  );
}

function SummaryStrip({
  tco,
  monthly,
  mpg,
  realMonthly,
}: {
  tco: number;
  monthly: number;
  mpg?: number;
  realMonthly: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 rounded-lg bg-zinc-50 p-3 sm:grid-cols-4">
      <BigStat
        label="TCO (economic)"
        value={formatMoney(tco)}
        tooltip="Ownership cost: depreciation + interest + fuel + insurance + maintenance + repairs + taxes/fees. Excludes principal so price isn't double-counted."
      />
      <BigStat
        label="Real monthly cost"
        value={formatMoney(realMonthly, 2)}
        tooltip="Loan payment + (fuel + insurance + maintenance + repairs + taxes) divided over the ownership period. The actual cash burn per month."
      />
      <BigStat
        label="Monthly payment"
        value={formatMoney(monthly, 2)}
        tooltip="Loan payment only, not including operating costs."
      />
      <BigStat label="Effective MPG" value={formatMpg(mpg)} />
    </div>
  );
}

function MatchGlobalChip({
  current,
  target,
  label,
  onClick,
}: {
  current: number;
  target: number;
  label: string;
  onClick: () => void;
}) {
  if (current === target) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="self-start rounded-md border border-dashed border-zinc-300 px-1.5 py-0.5 text-[11px] text-zinc-600 transition-colors hover:bg-zinc-50"
    >
      <span aria-hidden>↺</span> match global ({label})
    </button>
  );
}

function BigStat({
  label,
  value,
  tooltip,
}: {
  label: string;
  value: string;
  tooltip?: string;
}) {
  return (
    <div className="flex flex-col">
      <span className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-[color:var(--color-muted)]">
        {label}
        {tooltip && (
          <Tooltip content={tooltip}>
            <InfoIcon />
          </Tooltip>
        )}
      </span>
      <span className="text-base font-semibold tabular-nums">{value}</span>
    </div>
  );
}
