import type { GlobalAssumptions } from "@/types/car";
import { Card, CardBody, Field, NumberInput } from "./ui";

type Props = {
  value: GlobalAssumptions;
  onChange: (next: GlobalAssumptions) => void;
};

export function GlobalAssumptionsPanel({ value, onChange }: Props) {
  const set = <K extends keyof GlobalAssumptions>(
    key: K,
    v: GlobalAssumptions[K],
  ) => onChange({ ...value, [key]: v });

  return (
    <Card>
      <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-6">
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-semibold">Your assumptions</h2>
          <p className="text-xs text-[color:var(--color-muted)]">
            Apply to every car. Change a per-car field to override; click
            <span className="mx-1 font-medium">↺ match global</span>
            on a car to revert.
          </p>
        </div>
        <div className="grid flex-shrink-0 grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Annual mileage">
            <NumberInput
              suffix="mi/yr"
              value={value.annualMileage}
              onValueChange={(v) => set("annualMileage", v)}
            />
          </Field>
          <Field label="Gas price">
            <NumberInput
              prefix="$"
              suffix="/gal"
              value={value.gasPrice}
              onValueChange={(v) => set("gasPrice", v)}
            />
          </Field>
          <Field label="Ownership">
            <NumberInput
              suffix="yr"
              value={value.ownershipYears}
              onValueChange={(v) => set("ownershipYears", v)}
            />
          </Field>
        </div>
      </CardBody>
    </Card>
  );
}
