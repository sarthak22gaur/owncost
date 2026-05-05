import { Badge, NumberInput, Tooltip, InfoIcon } from "./ui";
import type { CostField } from "@/types/car";

type Props = {
  label: string;
  field: CostField;
  /** The current computed value (may differ from field.value if user is on imported/manual). */
  computedValue?: number;
  onChange: (next: CostField) => void;
  tooltip?: string;
  showSourceMenu?: boolean;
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
}: Props) {
  const handleValue = (n: number) => {
    onChange({
      ...field,
      value: n,
      source: "manual",
      manualValue: n,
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
        value={field.value}
        onValueChange={handleValue}
      />
      {showSourceMenu && (
        <div className="flex flex-wrap items-center gap-1.5">
          {field.importedValue !== undefined && (
            <ResetChip
              onClick={() => setSource("imported")}
              disabled={field.source === "imported"}
              label={`Reset to imported ($${Math.round(
                field.importedValue,
              ).toLocaleString()})`}
            />
          )}
          {computedValue !== undefined && (
            <ResetChip
              onClick={() => setSource("computed")}
              disabled={field.source === "computed"}
              label={`Reset to computed ($${Math.round(
                computedValue,
              ).toLocaleString()})`}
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
