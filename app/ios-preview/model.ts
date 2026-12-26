export const results = ["未入力", "余裕あり", "ぎりぎり", "回数不足", "欠席", "痛みあり"] as const;
export type Result = (typeof results)[number];

export function makePlan(max: number, goal: number, step: number, outcomes: Result[]) {
  if (![max, goal, step].every((n) => Number.isFinite(n) && n > 0 && n <= 999))
    return "重量を正の数で入力してください。";
  if (max >= goal) return "実測で目標に到達しました。増量はここまでです。";
  if (step > max * 0.05) return "増減幅は実測MAXの5%以下にしてください。";
  const roundDown = (percent: number) =>
    Number((Math.floor((max * percent) / (100 * step) + 1e-9) * step).toFixed(2));
  const load = [roundDown(80), roundDown(70)];
  const cap = [roundDown(85), roundDown(75)];
  let stopped = false;
  return Array.from({ length: 8 }, (_, i) => {
    if (stopped) return null;
    const lane = i % 2;
    const kg = load[lane];
    const result = outcomes[i] ?? "未入力";
    if (result === "痛みあり") stopped = true;
    if (result === "余裕あり") load[lane] = Math.min(cap[lane], kg + step);
    if (result === "回数不足") load[lane] = Math.max(step, kg - step);
    const next = Number(load[lane].toFixed(2));
    load[lane] = next;
    const reason =
      result === "痛みあり"
        ? "中止。以降の提案を休止します。"
        : result === "欠席"
          ? "振替なし・据え置き"
          : result === "未入力"
            ? "仮の予定"
            : result === "ぎりぎり"
              ? "余力が少ないため据え置き"
              : next === kg
                ? "増減の限度に到達"
                : next > kg
                  ? "余力があり1段階アップ"
                  : "回数不足で1段階ダウン";
    return { kg, reps: lane ? 5 : 3, purpose: lane ? "反復練習" : "重量重視", result, reason, next };
  });
}

export function timeAfter(value: string, minutes: number) {
  if (!value) return "未設定";
  const [hour, min] = value.split(":").map(Number);
  const total = hour * 60 + min + minutes;
  const t = (total + 1440) % 1440;
  return (
    (total < 0 ? "前日 " : total >= 1440 ? "翌日 " : "") +
    [Math.floor(t / 60), t % 60].map((n) => String(n).padStart(2, "0")).join(":")
  );
}

export function stats(values: (number | null)[], days: number) {
  const known = values.slice(0, days).filter((n): n is number => n !== null);
  const sum = known.reduce((a, b) => a + b, 0);
  return { days: known.length, sum, mean: known.length ? sum / known.length : null };
}

export type Segment = { minutes: string; speed: string; incline: string };
export function treadmill(segments: Segment[]) {
  if (
    !segments.length ||
    segments.some(
      (s) =>
        [s.minutes, s.speed, s.incline].some((v) => !v.trim() || !Number.isFinite(+v)) ||
        +s.minutes <= 0 ||
        +s.minutes > 180 ||
        +s.speed <= 0 ||
        +s.speed > 40 ||
        +s.incline < -10 ||
        +s.incline > 40,
    )
  )
    return null;
  return {
    minutes: segments.reduce((t, s) => t + Number(s.minutes), 0),
    km: segments.reduce((d, s) => d + (Number(s.minutes) * Number(s.speed)) / 60, 0),
  };
}

export const meals = ["朝食", "昼食", "夕食"];
export const metric = (n: number) => n.toLocaleString("ja-JP", { maximumFractionDigits: 2 });
export const exercises = ["ベンチプレス", "バーベルスクワット", "デッドリフト"];
export const weekdays = Array.from("月火水木金土日");
