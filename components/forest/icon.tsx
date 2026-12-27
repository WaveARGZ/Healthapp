import Link from "next/link";

const strokes = {
  home: "M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2Z",
  lift: "M3 8v8m3-11v14m12-14v14m3-11v8M6 12h12M1 12h2m18 0h2",
  meal: "M3 3v6q0 3 3 3h1q3 0 3-3V3M6.5 3v18M20 21V3q-6 2-5 11h5",
  chart: "M3 21h18M5 16v-4m7 4V8m7 8V3",
  gear: "M10 2h4l.8 2.8 2 1.1 2.8-.6 2 3.4-1.9 2.2v2.2l1.9 2.2-2 3.4-2.8-.6-2 1.1L14 22h-4l-.8-2.8-2-1.1-2.8.6-2-3.4 1.9-2.2v-2.2L2.4 8.7l2-3.4 2.8.6 2-1.1ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  person: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0",
  profile:
    "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5.7 19q1.1-4.7 6.3-4.7t6.3 4.7",
  calendar:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M8 3v4m8-4v4M3 10h18m-13 4h1m3 0h1m3 0h1m-9 3h1m3 0h1",
  plus: "M12 4v16M4 12h16",
  minus: "M5 12h14",
  close: "m5 5 14 14M19 5 5 19",
  check: "m4 12 5 5L20 6",
  right: "m9 5 7 7-7 7",
  down: "m5 9 7 7 7-7",
  left: "m15 5-7 7 7 7",
  up: "m5 15 7-7 7 7",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  back: "M4 12h16m-9-7-7 7 7 7",
  timer: "M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM10 2h4m-2 0v3m5 5-5 4m7-7 2-2",
  bell: "M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3Z M10 20q2 3 4 0",
  camera:
    "M5 7h2l2-3h6l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  weight: "M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM7 8q5-3 10 0l-2 4a10 10 0 0 0-6 0Zm5 3 1-2",
  trend: "M3 18 9 11l4 4 8-10m-7 0h7v7",
  edit: "m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1Zm10-10 5 5",
  trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  star: "m12 2 3 6.5 7 .9-5 5 1.3 7.1L12 18l-6.3 3.5L7 14.4l-5-5 7-.9Z",
  addDay: "M6 5h12q3 0 3 3v11q0 2-2 2H5q-2 0-2-2V8q0-3 3-3M8 3v4m8-4v4M3 10h18m-9 3v5m-2.5-2.5h5",
  history: "M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2",
  chat: "M5 4h14q2 0 2 2v10q0 2-2 2H9l-6 4V6q0-2 2-2M7 9h10M7 13h6",
  barcode: "M3 8V4h4m10 0h4v4m0 8v4h-4M7 20H3v-4M7 8v8m3-8v8m2-8v8m5-8v8",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5",
  book: "M5 4q0-1 2-1h12v18H7q-2 0-2-2ZM5 19q0-2 2-2h12M9 8h6M9 11h4",
  menu: "M3 6h18M3 12h18M3 18h18",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.3",
  lock: "M5 10h14v11H5Zm3 0V7a4 4 0 1 1 8 0v3m-4 4v3",
  play: "m7 4 13 8-13 8Z",
  pause: "M8 5v14M16 5v14",
  reset: "M4 9a9 9 0 1 1 1 9M4 3v7h6",
  copy: "M8 9h12v12H8Z M4 15V3h12",
  album: "M4 4h16v16H4ZM4 16l5-5 4 4 2-2 5 5M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  target: "M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5m0 5 5-5V4l4-2-1 3 2 1-3 1h-2",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  morning: "M3 17h18M6 21h12M7 17a5 5 0 1 1 10 0M12 3v5m-3-2 3-3 3 3M3 10l2 2m14 0 2-2",
  moon: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z",
  snack: "M4 7h13v7q0 5-5 5H9q-5 0-5-5ZM17 9h2a3 3 0 0 1 0 6h-2M8 4V2m5 2V2M4 22h15",
  erase: "m9 5-7 7 7 7h12V5ZM12 10l4 4m-4 0 4-4",
  compare: "M3 4h7v16H3ZM14 4h7v16h-7Z",
  exit: "M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5",
  tune: "M4 7h5m5 0h6M4 17h9m5 0h2M9 4h5v6H9ZM13 14h5v6h-5Z",
  body: "M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM5 16l2-6h10l2 6M9 11v5l-1 6m7-11v5l1 6",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2",
  dots: "M5 12a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0Zm7.8 0a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0Zm7.8 0a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0Z",
} as const;
export type SymbolName = keyof typeof strokes;
export function Icon({
  name,
  size = 22,
  solid = false,
}: {
  name: SymbolName;
  size?: number;
  solid?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      className="icon"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={solid ? "currentColor" : "none"}
      focusable="false"
      aria-hidden="true"
    >
      <path d={strokes[name]} />
    </svg>
  );
}
export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" className="mark">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M2 32 12.5 5H24c6.5 0 10.7 5.7 7.1 11.2a9 9 0 0 1-3.6 3.2c3.4 6.6-2 12.6-9.3 12.6h-6l2.2-5.7h4.3c4.4 0 6.3-5.3 1.4-5.3h-3.6l2.2-5.5h3.5c4.5 0 6-5 1.2-5H17L8.6 32Z"
      />
    </svg>
  );
}
export function Brand({ to = "/dashboard" }: { to?: string }) {
  return (
    <Link className="brand" href={to} aria-label="BodyMake ホーム">
      <Mark />
      <span>BodyMake</span>
    </Link>
  );
}
