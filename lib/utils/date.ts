export function toDateInputValue(date = new Date()): string {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

export function toTimeInputValue(date = new Date()): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function formatDate(dateValue: string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "long",
    day: "numeric",
    ...options,
  }).format(new Date(`${dateValue}T00:00:00`));
}

export function requestedDay(search: string, today = toDateInputValue()): string | null {
  const day = new URLSearchParams(search).get("date");
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day) || day > today) return null;
  const date = new Date(day + "T12:00:00");
  return Number.isFinite(date.getTime()) && toDateInputValue(date) === day ? day : null;
}

export function formatToday(): string {
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(new Date());
}
