import * as React from "react";

type DivProps = React.HTMLAttributes<HTMLDivElement>;

function cx(...parts: Array<string | false | undefined | null>) {
  return parts.filter(Boolean).join(" ");
}

export function Card({ className, ...rest }: DivProps) {
  return (
    <div
      className={cx(
        "rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-surface)] shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
        className,
      )}
      {...rest}
    />
  );
}

export function CardHeader({ className, ...rest }: DivProps) {
  return (
    <div
      className={cx("border-b border-[color:var(--color-border)] px-5 py-4", className)}
      {...rest}
    />
  );
}

export function CardBody({ className, ...rest }: DivProps) {
  return <div className={cx("px-5 py-4", className)} {...rest} />;
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
};

export function Button({
  className,
  variant = "secondary",
  size = "md",
  ...rest
}: ButtonProps) {
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--color-accent)]/40 disabled:opacity-50 disabled:cursor-not-allowed",
        size === "sm" ? "px-2.5 py-1 text-sm" : "px-3.5 py-2 text-sm",
        variant === "primary" &&
          "bg-[color:var(--color-accent)] text-white hover:bg-teal-700",
        variant === "secondary" &&
          "border border-[color:var(--color-border)] bg-white text-[color:var(--color-foreground)] hover:bg-zinc-50",
        variant === "ghost" &&
          "text-[color:var(--color-foreground)] hover:bg-zinc-100",
        variant === "danger" &&
          "border border-[color:var(--color-border)] bg-white text-[color:var(--color-bad)] hover:bg-red-50",
        className,
      )}
      {...rest}
    />
  );
}

type FieldProps = {
  label: string;
  hint?: string;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
};

export function Field({ label, hint, htmlFor, className, children }: FieldProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cx("flex flex-col gap-1", className)}
    >
      <span className="text-xs font-medium text-[color:var(--color-muted)] uppercase tracking-wide">
        {label}
      </span>
      {children}
      {hint && (
        <span className="text-xs text-[color:var(--color-muted)]">{hint}</span>
      )}
    </label>
  );
}

type TextInputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  function TextInput({ className, ...rest }, ref) {
    return (
      <input
        ref={ref}
        className={cx(
          "rounded-md border border-[color:var(--color-border)] bg-white px-2.5 py-1.5 text-sm shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)] placeholder:text-zinc-400 focus:border-[color:var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-accent)]/30",
          className,
        )}
        {...rest}
      />
    );
  },
);

type NumberInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange"
> & {
  value: number | undefined;
  onValueChange: (n: number) => void;
  prefix?: string;
  suffix?: string;
};

function formatForInput(v: number | undefined): string {
  if (!Number.isFinite(v)) return "";
  return String(Math.round((v as number) * 100) / 100);
}

export function NumberInput({
  value,
  onValueChange,
  prefix,
  suffix,
  className,
  step,
  min,
  max,
  onFocus,
  onBlur,
  ...rest
}: NumberInputProps) {
  // Keep a local draft while the input is focused so the user can clear or
  // type intermediate values like "" or "1." without the parent-controlled
  // value prop snapping the display back to "0" mid-edit.
  const [focused, setFocused] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const display = focused ? draft : formatForInput(value);

  return (
    <div
      className={cx(
        "flex items-center gap-1 rounded-md border border-[color:var(--color-border)] bg-white px-2.5 py-1.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)] focus-within:border-[color:var(--color-accent)] focus-within:ring-2 focus-within:ring-[color:var(--color-accent)]/30",
        className,
      )}
    >
      {prefix && (
        <span className="select-none text-sm text-zinc-400">{prefix}</span>
      )}
      <input
        type="number"
        inputMode="decimal"
        step={step ?? "any"}
        min={min}
        max={max}
        value={display}
        onFocus={(e) => {
          setDraft(formatForInput(value));
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          // Empty / unparseable on blur commits as 0.
          if (draft === "" || Number.isNaN(Number(draft))) {
            onValueChange(0);
          }
          onBlur?.(e);
        }}
        onChange={(e) => {
          const next = e.target.value;
          setDraft(next);
          if (next === "") return; // allow empty mid-edit
          const n = Number(next);
          if (!Number.isNaN(n)) onValueChange(n);
        }}
        className="w-full bg-transparent text-sm focus:outline-none"
        {...rest}
      />
      {suffix && (
        <span className="select-none text-sm text-zinc-400">{suffix}</span>
      )}
    </div>
  );
}

type BadgeProps = DivProps & {
  tone?: "neutral" | "good" | "bad" | "accent" | "warn";
};

export function Badge({ tone = "neutral", className, ...rest }: BadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide",
        tone === "neutral" && "bg-zinc-100 text-zinc-600",
        tone === "good" && "bg-emerald-50 text-emerald-700",
        tone === "bad" && "bg-rose-50 text-rose-700",
        tone === "accent" && "bg-teal-50 text-teal-700",
        tone === "warn" && "bg-amber-50 text-amber-700",
        className,
      )}
      {...rest}
    />
  );
}

export function Tooltip({
  children,
  content,
}: {
  children: React.ReactNode;
  content: string;
}) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 hidden w-56 -translate-x-1/2 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs leading-snug text-white shadow-lg group-hover:block">
        {content}
      </span>
    </span>
  );
}

export function InfoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      aria-hidden="true"
      className={cx("inline-block text-zinc-400", className)}
    >
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="8" cy="4.6" r="0.9" fill="currentColor" />
      <rect x="7.25" y="6.5" width="1.5" height="5" rx="0.5" fill="currentColor" />
    </svg>
  );
}

export function Divider({ className }: { className?: string }) {
  return (
    <hr
      className={cx(
        "border-0 border-t border-[color:var(--color-border)]",
        className,
      )}
    />
  );
}
