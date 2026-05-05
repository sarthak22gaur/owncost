import { Button, Card, CardBody } from "./ui";

type Props = {
  onPaste: () => void;
  onLoadDemo: () => void;
  onWatchDemo: () => void;
};

export function Welcome({ onPaste, onLoadDemo, onWatchDemo }: Props) {
  return (
    <Card className="overflow-hidden">
      <CardBody className="flex flex-col items-start gap-6 px-6 py-10 sm:items-center sm:px-12 sm:py-14 sm:text-center">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-[color:var(--color-accent)] text-white"
          aria-hidden
        >
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 13l2-5a3 3 0 0 1 2.8-2h8.4a3 3 0 0 1 2.8 2l2 5" />
            <path d="M3 13v5a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1h10v1a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-5" />
            <circle cx="7.5" cy="15.5" r="1" fill="currentColor" />
            <circle cx="16.5" cy="15.5" r="1" fill="currentColor" />
          </svg>
        </div>

        <div className="flex flex-col gap-3 sm:max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Compare cars by what they actually cost you to own.
          </h2>
          <p className="text-sm leading-relaxed text-[color:var(--color-muted)] sm:text-base">
            Paste any cost-to-own report (Edmunds, etc.), override the
            assumptions with your real APR, mileage, and gas price, and see
            the side-by-side delta — including what you&apos;re actually paying
            per month.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <Button variant="primary" onClick={onPaste} className="px-5 py-2.5">
            Paste your first report
          </Button>
          <Button onClick={onLoadDemo} className="px-5 py-2.5">
            Load Sonata vs Elantra demo
          </Button>
          <button
            type="button"
            onClick={onWatchDemo}
            className="inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm text-[color:var(--color-muted)] transition-colors hover:text-[color:var(--color-foreground)]"
          >
            <span aria-hidden>▶</span>
            <span className="underline decoration-dotted underline-offset-2">
              Watch 30s demo
            </span>
          </button>
        </div>

        <ul className="grid w-full grid-cols-1 gap-3 pt-2 text-sm text-[color:var(--color-muted)] sm:grid-cols-3 sm:gap-6 sm:pt-4">
          <Highlight
            title="Real numbers"
            body="Your APR, your mileage, your gas price — not Edmunds' generic averages."
          />
          <Highlight
            title="Two views"
            body="See economic TCO and real cash burn per month, side-by-side."
          />
          <Highlight
            title="Decision breakdown"
            body="Where the cost difference actually comes from, sorted by impact."
          />
        </ul>
      </CardBody>
    </Card>
  );
}

function Highlight({ title, body }: { title: string; body: string }) {
  return (
    <li className="flex flex-col gap-1 rounded-lg border border-[color:var(--color-border)] bg-zinc-50/60 p-3 text-left">
      <span className="text-xs font-semibold uppercase tracking-wide text-[color:var(--color-foreground)]">
        {title}
      </span>
      <span className="text-xs leading-relaxed">{body}</span>
    </li>
  );
}
