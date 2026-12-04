/** Formats an integer FCFA amount with spaced thousands: 12500 -> "12 500". */
export function formatFcfa(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  return (
    sign +
    Math.abs(rounded)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  );
}

type Props = {
  amount: number;
  /** Measurement unit shown after the currency, e.g. "bag", "bucket", "kg". */
  unit?: string;
  className?: string;
};

/** Price display: "12 500 FCFA / bag" (DESIGN.md section 5). */
export function PriceTag({ amount, unit, className = '' }: Props) {
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-1 ${className}`.trim()}>
      <span className="tabular font-display text-[22px] font-bold leading-7 text-primary">
        {formatFcfa(amount)}
      </span>
      <span className="text-sm font-bold uppercase text-ink">FCFA</span>
      {unit ? <span className="text-sm text-muted">/ {unit}</span> : null}
    </span>
  );
}
