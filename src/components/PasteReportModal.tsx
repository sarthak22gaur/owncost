import * as React from "react";
import { Button, Card, CardBody, CardHeader, Divider } from "./ui";
import { parseReport, type ParsedReport } from "@/lib/parser";
import { formatMoney } from "@/lib/formatting";

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: (parsed: ParsedReport, rawText: string) => void;
};

export function PasteReportModal({ open, onClose, onConfirm }: Props) {
  if (!open) return null;
  return <PasteReportModalInner onClose={onClose} onConfirm={onConfirm} />;
}

function PasteReportModalInner({
  onClose,
  onConfirm,
}: Omit<Props, "open">) {
  const [text, setText] = React.useState("");
  const [parsed, setParsed] = React.useState<ParsedReport | null>(null);

  const handleParse = () => {
    setParsed(parseReport(text));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Card className="max-h-[90vh] overflow-hidden">
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">
                Paste cost-to-own report
              </h2>
              <p className="text-xs text-[color:var(--color-muted)]">
                Copy any Cost-to-Own report (e.g. from Edmunds) and paste it
                here. We&apos;ll extract the structured fields.
              </p>
            </div>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </CardHeader>
          <CardBody className="flex max-h-[75vh] flex-col gap-4 overflow-y-auto">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              placeholder="Paste the report text here…"
              className="min-h-[180px] w-full rounded-md border border-[color:var(--color-border)] bg-white p-3 font-mono text-xs leading-relaxed shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)] focus:border-[color:var(--color-accent)] focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <Button variant="primary" onClick={handleParse} disabled={!text.trim()}>
                Parse report
              </Button>
              <Button variant="ghost" onClick={() => setText("")} disabled={!text}>
                Clear
              </Button>
            </div>

            {parsed && (
              <>
                <Divider />
                <ParsedPreview parsed={parsed} />
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => onConfirm(parsed, text)}
                  >
                    Add to comparison
                  </Button>
                </div>
              </>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function ParsedPreview({ parsed }: { parsed: ParsedReport }) {
  const rows: Array<[string, string | undefined]> = [
    ["Year", parsed.year ? String(parsed.year) : undefined],
    ["Make", parsed.make],
    ["Model", parsed.model],
    ["Trim", parsed.trim],
    [
      "Annual mileage",
      parsed.annualMileage ? `${parsed.annualMileage.toLocaleString()} mi` : undefined,
    ],
    ["True cost to own", money(parsed.totalCostToOwn)],
    ["Total cash price", money(parsed.totalCashPrice)],
    ["Depreciation", money(parsed.depreciation)],
    ["Taxes & fees", money(parsed.taxesFees)],
    ["Financing", money(parsed.financing)],
    ["Fuel", money(parsed.fuel)],
    ["Insurance", money(parsed.insurance)],
    ["Repairs", money(parsed.repairs)],
    ["Maintenance", money(parsed.maintenance)],
  ];

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">Extracted fields</h3>
      <div className="overflow-hidden rounded-md border border-[color:var(--color-border)]">
        <table className="w-full text-sm">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k} className="border-b border-[color:var(--color-border)] last:border-b-0">
                <td className="w-1/2 bg-zinc-50 px-3 py-1.5 text-xs uppercase tracking-wide text-[color:var(--color-muted)]">
                  {k}
                </td>
                <td className="px-3 py-1.5 tabular-nums">
                  {v ?? <span className="text-zinc-400">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {parsed.warnings.length > 0 && (
        <ul className="list-disc rounded-md bg-amber-50 px-6 py-2 text-xs text-amber-900">
          {parsed.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function money(n: number | undefined): string | undefined {
  if (n === undefined) return undefined;
  return formatMoney(n);
}
