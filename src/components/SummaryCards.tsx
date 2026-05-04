import type { CarComparisonItem } from "@/types/car";
import {
  cashFlow,
  resolveCost,
  totalInterest,
  totalOwnershipCost,
} from "@/lib/calculations";
import { formatMoney } from "@/lib/formatting";
import { Card, CardBody } from "./ui";

type Props = { cars: CarComparisonItem[] };

export function SummaryCards({ cars }: Props) {
  if (cars.length === 0) return null;

  const cheapestTco = pickMin(cars, totalOwnershipCost);
  const lowestMonthly = pickMin(cars, (c) => cashFlow(c).monthlyPayment);
  const lowestFuel = pickMin(cars, (c) => resolveCost(c.fuel));
  const bestFinancing = pickMin(cars, (c) =>
    totalInterest(c.price, c.downPayment, c.apr, c.loanTermMonths),
  );

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <SummaryTile
        title="Cheapest TCO"
        car={cheapestTco.car}
        value={formatMoney(cheapestTco.value)}
      />
      <SummaryTile
        title="Lowest monthly payment"
        car={lowestMonthly.car}
        value={formatMoney(lowestMonthly.value, 2)}
      />
      <SummaryTile
        title="Lowest 5-yr fuel"
        car={lowestFuel.car}
        value={formatMoney(lowestFuel.value)}
      />
      <SummaryTile
        title="Best financing"
        car={bestFinancing.car}
        value={formatMoney(bestFinancing.value)}
        sublabel="lowest total interest"
      />
    </div>
  );
}

function SummaryTile({
  title,
  car,
  value,
  sublabel,
}: {
  title: string;
  car: CarComparisonItem;
  value: string;
  sublabel?: string;
}) {
  return (
    <Card>
      <CardBody className="flex flex-col gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[color:var(--color-muted)]">
          {title}
        </span>
        <span className="text-xl font-semibold tabular-nums">{value}</span>
        <span className="text-xs text-[color:var(--color-foreground)] truncate">
          {car.name}
        </span>
        {sublabel && (
          <span className="text-[11px] text-[color:var(--color-muted)]">
            {sublabel}
          </span>
        )}
      </CardBody>
    </Card>
  );
}

function pickMin(
  cars: CarComparisonItem[],
  fn: (c: CarComparisonItem) => number,
): { car: CarComparisonItem; value: number } {
  let best = cars[0];
  let bestVal = fn(best);
  for (let i = 1; i < cars.length; i++) {
    const v = fn(cars[i]);
    if (v < bestVal) {
      best = cars[i];
      bestVal = v;
    }
  }
  return { car: best, value: bestVal };
}
