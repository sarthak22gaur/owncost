"use client";

import * as React from "react";
import {
  DEFAULT_GLOBAL,
  type CarComparisonItem,
  type ComparisonState,
  type GlobalAssumptions,
} from "@/types/car";
import { CarCard } from "@/components/CarCard";
import { ComparisonTable } from "@/components/ComparisonTable";
import { DeltaBreakdown } from "@/components/DeltaBreakdown";
import { DemoVideoModal } from "@/components/DemoVideoModal";
import { GlobalAssumptionsPanel } from "@/components/GlobalAssumptions";
import { PasteReportModal } from "@/components/PasteReportModal";
import { SummaryCards } from "@/components/SummaryCards";
import { Button } from "@/components/ui";
import {
  blankCar,
  carFromParsed,
  duplicateCar,
} from "@/lib/import";
import { recomputeDerived } from "@/lib/calculations";
import { demoCars, demoGlobal } from "@/lib/seed";
import { clearState, loadState, saveState } from "@/lib/storage";

export default function Home() {
  const [cars, setCars] = React.useState<CarComparisonItem[]>([]);
  const [global, setGlobal] = React.useState<GlobalAssumptions>(DEFAULT_GLOBAL);
  const [baselineId, setBaselineId] = React.useState<string | undefined>();
  const [comparisonId, setComparisonId] = React.useState<string | undefined>();
  const [pasteOpen, setPasteOpen] = React.useState(false);
  const [demoOpen, setDemoOpen] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);

  // Hydrate from localStorage. The setState inside an effect is intentional
  // here: localStorage is an external system we synchronize from on mount,
  // and we can't read it during render (SSR mismatch).
  React.useEffect(() => {
    const saved = loadState();
    if (saved && saved.cars.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCars(saved.cars);
      setBaselineId(saved.baselineId ?? saved.cars[0].id);
      setGlobal(saved.global);
    } else {
      const seeded = demoCars();
      setCars(seeded);
      setBaselineId(seeded[0].id);
      setGlobal(demoGlobal());
    }
    setHydrated(true);
  }, []);

  // Persist on change.
  React.useEffect(() => {
    if (!hydrated) return;
    const state: ComparisonState = { cars, baselineId, global };
    saveState(state);
  }, [cars, baselineId, global, hydrated]);

  const updateCar = (next: CarComparisonItem) => {
    setCars((prev) =>
      prev.map((c) => (c.id === next.id ? recomputeDerived(next) : c)),
    );
  };

  /**
   * Update shared assumptions and propagate to cars whose current value
   * matches the previous global value (i.e. cars that haven't been overridden).
   * Cars whose value differs from prev global keep their override.
   */
  const updateGlobal = (next: GlobalAssumptions) => {
    setGlobal((prev) => {
      setCars((prevCars) =>
        prevCars.map((c) => {
          const u: Partial<CarComparisonItem> = {};
          if (c.annualMileage === prev.annualMileage)
            u.annualMileage = next.annualMileage;
          if (c.gasPrice === prev.gasPrice) u.gasPrice = next.gasPrice;
          if (c.ownershipYears === prev.ownershipYears)
            u.ownershipYears = next.ownershipYears;
          if (Object.keys(u).length === 0) return c;
          return recomputeDerived({ ...c, ...u });
        }),
      );
      return next;
    });
  };

  const addBlank = () => {
    const car = blankCar(global, `Car ${cars.length + 1}`);
    setCars((prev) => [...prev, car]);
    if (!baselineId) setBaselineId(car.id);
  };

  const removeCar = (id: string) => {
    setCars((prev) => prev.filter((c) => c.id !== id));
    if (baselineId === id) setBaselineId(undefined);
    if (comparisonId === id) setComparisonId(undefined);
  };

  const duplicate = (id: string) => {
    setCars((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      if (idx === -1) return prev;
      const copy = duplicateCar(prev[idx]);
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
  };

  const handleParsedConfirm = (
    parsed: Parameters<React.ComponentProps<typeof PasteReportModal>["onConfirm"]>[0],
    rawText: string,
  ) => {
    const car = carFromParsed(parsed, rawText, global);
    setCars((prev) => [...prev, car]);
    if (!baselineId) setBaselineId(car.id);
    setPasteOpen(false);
  };

  const loadDemo = () => {
    const seeded = demoCars();
    setCars(seeded);
    setBaselineId(seeded[0].id);
    setComparisonId(seeded[1]?.id);
    setGlobal(demoGlobal());
  };

  const reset = () => {
    if (
      typeof window !== "undefined" &&
      window.confirm("Clear all cars and reset?")
    ) {
      clearState();
      setCars([]);
      setBaselineId(undefined);
      setComparisonId(undefined);
      setGlobal(DEFAULT_GLOBAL);
    }
  };

  const exportJson = () => {
    const data = JSON.stringify({ cars, baselineId, global }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "owncost-comparison.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ComparisonState;
      if (!Array.isArray(parsed.cars)) throw new Error("Invalid file");
      setCars(parsed.cars);
      setBaselineId(parsed.baselineId ?? parsed.cars[0]?.id);
      if (parsed.global) setGlobal(parsed.global);
    } catch {
      window.alert("Could not import file. Make sure it's a JSON export.");
    }
  };

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className="flex min-h-full flex-col bg-[color:var(--color-background)]">
      <Header />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <Toolbar
          onAdd={addBlank}
          onPaste={() => setPasteOpen(true)}
          onWatchDemo={() => setDemoOpen(true)}
          onDemo={loadDemo}
          onReset={reset}
          onExport={exportJson}
          onImportClick={() => fileInputRef.current?.click()}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importJson(f);
            e.target.value = "";
          }}
        />

        <GlobalAssumptionsPanel value={global} onChange={updateGlobal} />
        <SummaryCards cars={cars} />
        <ComparisonTable cars={cars} />
        <DeltaBreakdown
          cars={cars}
          baselineId={baselineId}
          onChangeBaseline={setBaselineId}
          comparisonId={comparisonId}
          onChangeComparison={setComparisonId}
        />

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Cars</h2>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {cars.map((c) => (
              <CarCard
                key={c.id}
                car={c}
                global={global}
                onChange={updateCar}
                onDuplicate={() => duplicate(c.id)}
                onDelete={() => removeCar(c.id)}
                isBaseline={baselineId === c.id}
                onSetBaseline={() => setBaselineId(c.id)}
              />
            ))}
            {cars.length === 0 && (
              <div className="rounded-xl border border-dashed border-[color:var(--color-border)] bg-white p-8 text-center text-sm text-[color:var(--color-muted)]">
                No cars yet. Add one manually, paste a report, or load the demo.
              </div>
            )}
          </div>
        </section>

        <Footnote />
      </main>

      <PasteReportModal
        open={pasteOpen}
        onClose={() => setPasteOpen(false)}
        onConfirm={handleParsedConfirm}
      />
      <DemoVideoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}

function Header() {
  return (
    <header className="border-b border-[color:var(--color-border)] bg-white">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[color:var(--color-accent)] text-white"
            aria-hidden
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 13l2-5a3 3 0 0 1 2.8-2h8.4a3 3 0 0 1 2.8 2l2 5" />
              <path d="M3 13v5a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1h10v1a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-5" />
              <circle cx="7.5" cy="15.5" r="1" fill="currentColor" />
              <circle cx="16.5" cy="15.5" r="1" fill="currentColor" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight">OwnCost</div>
            <div className="text-xs text-[color:var(--color-muted)]">
              Compare the real cost of owning cars using your mileage,
              financing, and fuel assumptions.
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function Toolbar({
  onAdd,
  onPaste,
  onWatchDemo,
  onDemo,
  onReset,
  onExport,
  onImportClick,
}: {
  onAdd: () => void;
  onPaste: () => void;
  onWatchDemo: () => void;
  onDemo: () => void;
  onReset: () => void;
  onExport: () => void;
  onImportClick: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="flex flex-col items-start gap-0.5">
        <Button variant="primary" onClick={onPaste}>
          Paste report
        </Button>
        <button
          type="button"
          onClick={onWatchDemo}
          className="-ml-0.5 inline-flex items-center gap-1 rounded-sm px-1 py-0.5 text-[11px] text-[color:var(--color-muted)] hover:text-[color:var(--color-foreground)]"
        >
          <span>Not sure what to paste?</span>
          <span aria-hidden>▶</span>
          <span className="underline decoration-dotted underline-offset-2">
            Watch demo
          </span>
        </button>
      </div>
      <Button onClick={onAdd}>Add car manually</Button>
      <Button variant="ghost" onClick={onDemo}>
        Load demo (Sonata vs Elantra)
      </Button>
      <div className="ml-auto flex flex-wrap gap-2">
        <Button variant="ghost" onClick={onExport}>
          Export JSON
        </Button>
        <Button variant="ghost" onClick={onImportClick}>
          Import JSON
        </Button>
        <Button variant="danger" onClick={onReset}>
          Reset
        </Button>
      </div>
    </div>
  );
}

function Footnote() {
  return (
    <div className="border-t border-[color:var(--color-border)] py-6 text-xs text-[color:var(--color-muted)]">
      <p>
        Calculations are estimates only. <strong>TCO</strong> is the economic
        cost of owning the car over the chosen period — depreciation +
        financing interest + fuel + insurance + maintenance + repairs +
        taxes/fees. Cash flow figures (monthly payment, total loan paid)
        are shown separately and not part of TCO.
      </p>
    </div>
  );
}
