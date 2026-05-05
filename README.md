# OwnCost

Personalized car total-cost-of-ownership comparison. Paste any cost-to-own report (Edmunds, etc.), override the assumptions with your real APR, mileage, and gas price, and see the side-by-side delta — including what each car actually costs you per month.

Single-page, client-side only. No backend, no accounts, no scraping. State persists to `localStorage` and can be shared via URL.

## What it does

- **Paste-report import** — resilient parser pulls structured fields out of pasted Cost-to-Own text (year/make/model, total cash price, depreciation, taxes & fees, financing, fuel, insurance, repairs, maintenance, mileage assumption). Handles label variations and Year-1..Year-5 breakdown rows.
- **Per-cost-field overrides** — every category can use the imported value, the locally-computed value (e.g. fuel from your mileage × MPG × gas price × inflation; financing interest from your APR + term), or a manual override. One-click reset between sources.
- **Side-by-side comparison table** — best-in-row highlighting (lowest cost, highest MPG), with grouped rows for pricing, financing, driving, and ownership cost.
- **Decision breakdown** — "Sonata costs about $4,572 more than Elantra over 5 years." Sorted main drivers with red/green delta bars, plus per-month / per-day / per-mile cost.
- **Two cost views** — *Economic TCO* (depreciation + interest + operating, what the car actually costs you) and *Real monthly cost* (loan payment + monthly operating, what leaves your bank account).
- **Global assumptions** — set annual mileage, gas price, and ownership years once at the top; per-car edits implicitly override and surface a "↺ match global" reset chip.
- **Shareable URL** — `Share link` button copies a `?s=…` URL. Recipients see the same comparison; the URL self-cleans on load so their edits don't get bookmarked under the sender's link.
- **JSON export/import**, duplicate, delete, reset, demo-data loader.

## Stack

Next.js 16 App Router · React 19 · TypeScript · Tailwind v4. No state library, no UI framework — small enough that hand-rolled components are clearer than reaching for shadcn.

## Run locally

```bash
npm install
npm run dev   # http://localhost:3005
```

```bash
npm run build && npm run start   # production-mode smoke test
npm run lint
npx tsc --noEmit
```

## Deploy to Vercel

1. Import the repo into Vercel.
2. Set `NEXT_PUBLIC_SITE_URL` to your production URL (e.g. `https://owncost.vercel.app`). This is read by `metadataBase` so OG previews use absolute URLs in social shares. Without it, previews fall back to `localhost:3005`.

That's the whole config — no other env vars, no backend, no database.

## Project layout

```
src/
  app/
    layout.tsx              metadata, fonts, body shell
    page.tsx                top-level state + composition
    icon.svg                favicon
    opengraph-image.tsx     1200x630 OG image (statically generated via next/og)
    globals.css
  components/
    Welcome.tsx             empty-state card with CTAs
    GlobalAssumptions.tsx   shared mileage / gas / years
    CarCard.tsx             editable per-car panel
    CostFieldInput.tsx      $ field with imported/computed/manual + reset chips
    ComparisonTable.tsx     side-by-side rows with winner highlighting
    DeltaBreakdown.tsx      "X costs $Y more" panel with sorted drivers
    SummaryCards.tsx        top stat tiles
    PasteReportModal.tsx    paste + parse preview + confirm
    DemoVideoModal.tsx      "watch demo" video player
    ui.tsx                  Card, Button, Field, NumberInput, Tooltip, Badge, …
  lib/
    calculations.ts         loan, fuel, TCO, real monthly, deltas
    parser.ts               Edmunds Cost-to-Own parser
    formatting.ts           USD/percent/MPG formatters
    storage.ts              localStorage save/load + migration
    share.ts                URL-safe base64 of {cars, baselineId, global}
    seed.ts                 demo Sonata vs Elantra fixtures
    import.ts               blank/duplicate cars, parsed → CarComparisonItem
  types/
    car.ts                  CarComparisonItem, CostField, GlobalAssumptions
scripts/
  test-parser.ts            assertions on the spec sample
  test-parser-v2.ts         richer Edmunds sample (summary + breakdown)
  test-parser-v3-…          breakdown-only stress test
  test-calc.ts              demo data → expected TCO and delta
  test-share.ts             URL encode/decode roundtrip
public/
  demo.mp4                  ~30s screen recording shown in the demo modal
```

Run any verification script with:

```bash
TMPDIR=/tmp npx tsx scripts/test-parser.ts
```

## Calculation notes

The two cost views answer different questions and will usually disagree:

- **Economic TCO** = depreciation + financing *interest* + fuel + insurance + maintenance + repairs + taxes & fees. Excludes loan principal so the purchase price isn't double-counted with depreciation. This is the true cost of *owning* the car.
- **Real monthly cost** = monthly loan *payment* (principal + interest, the cash you write a check for) + (fuel + insurance + maintenance + repairs + taxes & fees) ÷ (ownershipYears × 12). This is the cash burn while you have the loan.

Loan payment uses the standard amortization formula:

```
payment = principal × r / (1 − (1 + r)^−termMonths)   where r = APR/12
```

Fuel uses an effective MPG weighted by city/highway split (harmonic mean over miles), with optional annual fuel inflation compounding over the ownership period.

## License

UNLICENSED. Personal project — open an issue if you want to use any of this.
