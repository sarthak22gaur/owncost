import { Badge, NumberInput, Tooltip, InfoIcon } from "./ui";
import type { CostField } from "@/types/car";
import { formatMoney } from "@/lib/formatting";

type Props = {
  label: string;
  field: CostField;
  /** The current computed value (may differ from field.value if user is on imported/manual). */
  computedValue?: number;
  onChange: (next: CostField) => void;
  tooltip?: string;
  showSourceMenu?: boolean;
  /**
   * Optional unit conversion: divide the stored value by this for display
   * and multiply user input by this before storing. Useful for fields whose
   * canonical unit is "5-year total" but which the user thinks of monthly.
   * The stored value (and everything else in the app) stays as the total.
   */
  displayDivisor?: number;
  /** Suffix shown inside the input (e.g. "/mo"). */
  displaySuffix?: string;
};

const SOURCE_LABEL: Record<CostField["source"], string> = {
  imported: "Imported",
  computed: "Computed",
  manual: "Manual",
};

export function CostFieldInput({
  label,
  field,
  computedValue,
  onChange,
  tooltip,
  showSourceMenu = true,
  displayDivisor,
  displaySuffix,
}: Props) {
  const divisor =
    displayDivisor && displayDivisor > 0 ? displayDivisor : 1;
  const showAlt = divisor !== 1;

  const handleValue = (displayed: number) => {
    const stored = displayed * divisor;
    onChange({
      ...field,
      value: stored,
      source: "manual",
      manualValue: stored,
    });
  };

  const setSource = (source: CostField["source"]) => {
    if (source === field.source) return;
    if (source === "imported") {
      const v = field.importedValue ?? field.value;
      onChange({ ...field, source: "imported", value: v });
    } else if (source === "computed") {
      const v = computedValue ?? field.value;
      onChange({ ...field, source: "computed", value: v });
    } else {
      const v = field.manualValue ?? field.value;
      onChange({ ...field, source: "manual", value: v, manualValue: v });
    }
  };

  const fmtChip = (storedValue: number) => {
    const display = storedValue / divisor;
    if (divisor === 1) {
      return `$${Math.round(display).toLocaleString()}`;
    }
    return `$${display.toFixed(2)}${displaySuffix ?? ""}`;
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-[color:var(--color-muted)]">
          {label}
          {tooltip && (
            <Tooltip content={tooltip}>
              <InfoIcon />
            </Tooltip>
          )}
        </span>
        <Badge
          tone={
            field.source === "manual"
              ? "warn"
              : field.source === "computed"
                ? "accent"
                : "neutral"
          }
        >
          {SOURCE_LABEL[field.source]}
        </Badge>
      </div>
      <NumberInput
        prefix="$"
        suffix={displaySuffix}
        value={field.value / divisor}
        onValueChange={handleValue}
      />
      {showAlt && (
        <span className="text-[11px] text-[color:var(--color-muted)]">
          ≈ {formatMoney(field.value)} total
        </span>
      )}
      {showSourceMenu && (
        <div className="flex flex-wrap items-center gap-1.5">
          {field.importedValue !== undefined && (
            <ResetChip
              onClick={() => setSource("imported")}
              disabled={field.source === "imported"}
              label={`Reset to imported (${fmtChip(field.importedValue)})`}
            />
          )}
          {computedValue !== undefined && (
            <ResetChip
              onClick={() => setSource("computed")}
              disabled={field.source === "computed"}
              label={`Reset to computed (${fmtChip(computedValue)})`}
            />
          )}
        </div>
      )}
    </div>
  );
}

function ResetChip({
  onClick,
  disabled,
  label,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1 rounded-md border border-dashed border-zinc-300 px-1.5 py-0.5 text-[11px] text-zinc-600 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
    >
      <span aria-hidden>↺</span>
      {label}
    </button>
  );
}
