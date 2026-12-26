import type { ReactNode } from "react";

const paths = {
  home: "M3 10 12 3l9 7v10H15v-6H9v6H3Z",
  training: "M6 6v12M3 9v6m15-9v12m3-9v6M6 12h12",
  food: "M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3c-4 2-5 6-5 11h5",
  progress: "M4 20V11m8 9V4m8 16v-7",
  list: "M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1",
  timer: "M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM10 2h4m-2 3V2m0 12 3-4m4-3 2-2",
  arrow: "m9 5 7 7-7 7",
  reset: "M3 11a9 9 0 1 1 2 7M3 4v7h7",
  watch: "M8 5l1-3h6l1 3M8 19l1 3h6l1-3M5 9q0-4 4-4h6q4 0 4 4v6q0 4-4 4H9q-4 0-4-4Zm7-1v4l2 1",
  bell: "M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3Zm5 10q2 3 4 0",
  walk: "M14 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM5 12l2-3 5-2 3 4 4 1m-7-5-2 7 5 3 1 5m-6-8-2 5-4 2",
  flame: "M9 21C2 18 4 10 7 8c0 3 1 4 2 4C13 8 9 5 13 2c1 5 8 7 7 13-1 4-3 6-6 6 2-3 0-5-2-7 0 3-4 4-3 7Z",
  lock: "M5 10h14v11H5Zm3 0V7a4 4 0 0 1 8 0v3m-4 5v2",
  check: "m4 12 5 5L20 6",
};

export function Icon({ name, size = 21 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Card({
  id,
  title,
  hint,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={-1} className="sample-panel">
      <h2>{title}</h2>
      {hint && <p>{hint}</p>}
      {children}
    </section>
  );
}

export function Choices({
  items,
  value,
  onChange,
  label,
}: {
  items: readonly string[];
  value: number;
  onChange: (i: number) => void;
  label: string;
}) {
  return (
    <div className="sample-choices" role="group" aria-label={label}>
      {items.map((item, i) => (
        <button key={item} aria-pressed={value === i} onClick={() => onChange(i)}>
          {item}
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  value,
  change,
  type = "number",
  min = 0,
  max,
  step = "any",
}: {
  label: string;
  value: string;
  change: (s: string) => void;
  type?: "time" | "number" | "date";
  min?: number;
  max?: number;
  step?: number | string;
}) {
  return (
    <label>
      {label}
      <input
        type={type}
        value={value}
        min={type === "number" ? min : undefined}
        max={max}
        step={type === "number" ? step : undefined}
        inputMode={type === "number" ? "decimal" : undefined}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}

export function Message({ children }: { children: ReactNode }) {
  return (
    <div className="sample-note" role="status">
      {children}
    </div>
  );
}

export type Go = (target: string) => void;
