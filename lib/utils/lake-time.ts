const morning = 5;
const day = 11;
const night = 18;

// The landscape follows the device clock, even when viewing an earlier record.
export function lakeTime(now: Date) {
  const hour = now.getHours();
  const period = hour < morning || hour >= night ? "night" : hour < day ? "morning" : "day";
  const next = new Date(now);
  if (hour >= night) next.setDate(next.getDate() + 1);
  next.setHours(period === "night" ? morning : period === "morning" ? day : night, 0, 0, 0);
  return { period, next } as const;
}
