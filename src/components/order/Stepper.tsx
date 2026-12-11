import { Minus, Plus } from "lucide-react";

type StepperProps = {
  label: string;
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  /** Text after the number, e.g. "months". */
  suffix?: string;
};

const stepButton =
  "inline-flex h-9 w-9 items-center justify-center rounded-full text-ocean-800 transition-colors hover:bg-ocean-100 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600";

/** A compact −/+ control for quantities and hire periods. */
export function Stepper({ label, value, min = 1, max, onChange, suffix }: StepperProps) {
  // "Quantity of Entry CPAP device" -> "Increase quantity of Entry CPAP device" (product names keep their case).
  const name = label.charAt(0).toLowerCase() + label.slice(1);
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full border border-[#c3d0dd] bg-white p-0.5">
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Decrease ${name}`} className={stepButton}>
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="min-w-10 px-1 text-center text-sm font-semibold tabular-nums text-ocean-950" aria-live="polite">
        {value}
        {suffix ? <span className="font-normal text-ink-muted"> {suffix}</span> : null}
      </span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Increase ${name}`} className={stepButton}>
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
