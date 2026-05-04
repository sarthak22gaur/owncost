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
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[color:var(--color-muted)]">
          {field.importedValue !== undefined && (
            <button
              type="button"
              onClick={() => setSource("imported")}
              disabled={field.source === "imported"}
              className="rounded-sm px-1 py-0.5 hover:bg-zinc-100 disabled:opacity-50"
            >
              use imported (${Math.round(field.importedValue).toLocaleString()})
            </button>
          )}
          {computedValue !== undefined && (
            <button
              type="button"
              onClick={() => setSource("computed")}
              disabled={field.source === "computed"}
              className="rounded-sm px-1 py-0.5 hover:bg-zinc-100 disabled:opacity-50"
            >
              use computed (${Math.round(computedValue).toLocaleString()})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
