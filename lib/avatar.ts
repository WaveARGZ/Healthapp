type Entry<K extends string> = Array<{ id: string } & Record<K, string>>;
type Journal = {
  weights: Entry<"measuredOn">;
  meals: Entry<"recordedAt">;
  workouts: Entry<"performedAt">;
  burns: Entry<"performedAt">;
  photos: Entry<"capturedAt">;
};

// One entry in the history is one record. Date selection, drafts, individual
// sets/foods and the sign or magnitude of health data never affect growth.
export const sources = [
  ["workouts", "トレーニング"],
  ["meals", "食事"],
  ["weights", "体重"],
  ["burns", "消費カロリー"],
  ["photos", "身体写真"],
] as const;
export type RecordType = (typeof sources)[number][0];
export type Tally = ReturnType<typeof countRecords>;

export function countRecords(book: Pick<Journal, RecordType>, TODAY: string) {
  const days = new Set<string>();
  function records<T extends { id: string }>(items: readonly T[], date: (item: T) => string) {
    const ids = new Set<string>();
    let today = 0;
    for (const item of items) {
      const when = date(item);
      if (!when || when > TODAY || ids.has(item.id)) continue;
      ids.add(item.id);
      days.add(when);
      if (when === TODAY) today++;
    }
    return { total: ids.size, today };
  }
  const byType = {
    workouts: records(book.workouts, (s) => s.performedAt),
    meals: records(book.meals, (s) => s.recordedAt),
    weights: records(book.weights, (s) => s.measuredOn),
    burns: records(book.burns, (s) => s.performedAt),
    photos: records(book.photos, (s) => s.capturedAt),
  };
  const sum = (column: "today" | "total") => sources.reduce((sum, [key]) => sum + byType[key][column], 0);
  return { total: sum("total"), today: sum("today"), days: days.size, byType };
}

// The shapes reference stable outfit identifiers rather than milestone numbers.
export const stages = [
  { at: 0, id: "tee", title: "Tシャツ" },
  { at: 1, id: "watch", title: "スポーツウォッチ" },
  { at: 5, id: "band", title: "ヘアバンド" },
  { at: 15, id: "sling", title: "サコッシュ" },
  { at: 30, id: "zip", title: "トラックジャケット" },
  { at: 60, id: "shell", title: "ウィンドシェル" },
  { at: 120, id: "pack", title: "デイパック" },
  { at: 240, id: "cap", title: "トレイルキャップ" },
  { at: 360, id: "trek", title: "トレッキングポール" },
  { at: 500, id: "flag", title: "山頂のフラッグ" },
] as const;
export type Stage = (typeof stages)[number];
export function growth(total: number) {
  const index = Math.max(
    0,
    stages.findLastIndex((s) => s.at <= total),
  );
  const stage: Stage = stages[index];
  const next: Stage | undefined = stages.at(index + 1);
  return {
    stage,
    next,
    index,
    remaining: next ? next.at - total : 0,
    fraction: next ? Math.max(0, (total - stage.at) / (next.at - stage.at)) : 1,
  };
}

export const hairstyles = [
  ["short", "ショート"],
  ["bob", "ボブ"],
  ["wave", "ウェーブ"],
  ["pony", "ポニーテール"],
  ["bun", "おだんご"],
  ["crop", "ベリーショート"],
] as const;
export const skins = [
  ["light", "ライト"],
  ["warm", "ウォーム"],
  ["honey", "ハニー"],
  ["tan", "タン"],
  ["deep", "ディープ"],
] as const;
export const hairColors = [
  ["ink", "ブラック"],
  ["cocoa", "ダークブラウン"],
  ["chestnut", "マロン"],
  ["flax", "ベージュ"],
  ["silver", "シルバー"],
] as const;
export const clothes = [
  ["pine", "フォレスト"],
  ["lagoon", "ミント"],
  ["stone", "アイボリー"],
  ["ocean", "ブルー"],
  ["rose", "ローズ"],
  ["sun", "マスタード"],
] as const;
export const expressions = [
  ["calm", "おだやか"],
  ["smile", "笑顔"],
  ["focus", "集中"],
] as const;
export const eyewear = [
  ["none", "なし"],
  ["round", "丸メガネ"],
  ["square", "角メガネ"],
] as const;
export type Avatar = {
  name: string;
  hair: (typeof hairstyles)[number][0];
  hairColor: (typeof hairColors)[number][0];
  skin: (typeof skins)[number][0];
  shirt: (typeof clothes)[number][0];
  glasses: (typeof eyewear)[number][0];
  expression: (typeof expressions)[number][0];
  hidden: boolean;
};
export const defaultAvatar: Avatar = {
  name: "",
  hair: "short",
  hairColor: "ink",
  skin: "warm",
  shirt: "pine",
  glasses: "none",
  expression: "calm",
  hidden: false,
};
export function avatarName(avatar: Avatar, profileName: string) {
  return avatar.name.trim() || profileName.trim() || "マイアバター";
}

export function readAvatar(value: unknown): Avatar {
  const result = { ...defaultAvatar };
  if (!value || typeof value !== "object") return result;
  const input = value as Record<string, unknown>;
  const opts = {
    hair: hairstyles,
    hairColor: hairColors,
    skin: skins,
    shirt: clothes,
    glasses: eyewear,
    expression: expressions,
  };
  for (const key of Object.keys(opts) as (keyof typeof opts)[]) {
    if (opts[key].some(([v]) => v === input[key])) Object.assign(result, { [key]: input[key] });
  }
  result.hidden = input.hidden === true;
  result.name = typeof input.name === "string" ? input.name.slice(0, 12) : "";
  return result;
}
