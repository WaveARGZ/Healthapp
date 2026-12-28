"use client";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import type { DashboardData } from "@/components/dashboard/dashboard-content";
import { HomeAdviceCard } from "@/components/dashboard/home-advice-card";
import { Logo } from "@/components/ui/logo";
import { countRecords, readAvatar, defaultAvatar, type Avatar } from "@/lib/avatar";
import { isFirebaseSelected } from "@/lib/firebase/config";
import { isCloudConfigured } from "@/lib/cloud/config";
import { currentFirebaseUser } from "@/lib/auth/firebase-session";
import { getDevicePhotoDates } from "@/lib/storage/device-body-photos";
import { bodyMakeClient } from "@/lib/api/client";
import { loadWorkoutPreferences } from "@/lib/api/workout-preferences-client";
import type { WorkoutSplitPlan } from "@/types/workout-preferences";
import { getWorkoutDayPlan } from "@/lib/workouts/workout-split";
import { setsFor } from "@/lib/workouts/workout-sets";
import { formatDate, toDateInputValue, requestedDay } from "@/lib/utils/date";
import { lakeTime } from "@/lib/utils/lake-time";
import { latestWeightEntry, isBodyWeightKg } from "@/lib/utils/current-weight";
import { summarizeDailyCalories } from "@/lib/utils/meal-calories";
import { summarizeDailyMacros } from "@/lib/utils/meal-macros";
import { estimateDailyCalorieGuide, estimateDailyMacroGuide } from "@/lib/utils/daily-calorie-guide";
import { AvatarView, HomeAvatar } from "./avatar";
import { Icon } from "./icon";

function shift(day: string, n: number) {
  const d = new Date(day + "T12:00:00");
  d.setDate(d.getDate() + n);
  return toDateInputValue(d);
}
const fmt = (n: number | null | undefined) => (n == null ? "—" : Math.round(n).toLocaleString("ja-JP"));
function Meter({ amount, max }: { amount: number | null; max: number | undefined }) {
  return max && amount !== null ? (
    <div className="track" aria-hidden="true">
      <span style={{ width: Math.min(100, (amount / max) * 100) + "%" }} />
    </div>
  ) : null;
}
type Preferences = { avatar: Avatar; isDetailedMode: boolean };
type Photo = { id: string; capturedAt: string };
function useAppearance(profileId: string | undefined) {
  const [prefs, set] = useState<Preferences>({ avatar: defaultAvatar, isDetailedMode: false });
  const [key, setKey] = useState("");
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [failed, fail] = useState(false);
  const [plan, planFor] = useState<WorkoutSplitPlan>();
  useEffect(() => {
    let active = true;
    async function init() {
      const uid = isFirebaseSelected
        ? (await currentFirebaseUser()).uid
        : isCloudConfigured
          ? profileId
          : "demo";
      if (!active) return;
      if (!uid || (isFirebaseSelected && profileId && profileId !== uid)) throw Error("account");
      const k = "bodymake.appearance.v1." + uid;
      try {
        const v = JSON.parse(localStorage.getItem(k) ?? "null");
        set({ avatar: readAvatar(v?.avatar), isDetailedMode: v?.isDetailedMode === true });
      } catch {
        fail(true);
      }
      setKey(k);
      const rows = isFirebaseSelected
        ? await getDevicePhotoDates(uid)
        : isCloudConfigured
          ? []
          : (await bodyMakeClient.getBodyPhotos()).map(({ id, capturedAt }) => ({ id, capturedAt }));
      if (active) setPhotos(rows);
    }
    void init().catch(() => {
      if (active) fail(true);
    });
    void loadWorkoutPreferences()
      .then((p) => {
        if (active) planFor(p.splitPlan);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [profileId]);
  function save(v: Preferences) {
    if (!key) return false;
    try {
      localStorage.setItem(key, JSON.stringify(v));
      set(v);
      return true;
    } catch {
      return false;
    }
  }
  return { prefs, save, photos, failed, plan };
}
type Props = {
  data: DashboardData;
  today: string;
  children: ReactNode;
  loading: boolean;
  error: string;
  mealFailed: boolean;
  workoutFailed: boolean;
};

// Schedule only the next boundary. iOS can suspend timers while the app is hidden.
function subscribeToLakeTime(notify: () => void) {
  let timer: number;
  function refresh() {
    window.clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    timer = window.setTimeout(refresh, lakeTime(now).next.getTime() - now.getTime());
    notify();
  }
  refresh();
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("focus", refresh);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("pageshow", refresh);
    window.removeEventListener("focus", refresh);
  };
}

export function ForestHome(props: Props) {
  const period = useSyncExternalStore(
    subscribeToLakeTime,
    () => lakeTime(new Date()).period,
    () => "morning",
  );
  return (
    <div className="forest trail-colors safe-top" data-period={period}>
      {props.loading ? (
        <>
          <div className="forest-head">
            <Logo href="/dashboard" />
          </div>
          <section aria-labelledby="record-status-title">
            <h1 id="record-status-title">記録する</h1>
            <div className="between py-4">
              <Link href="/weight">体重</Link>
              <Link href="/meals">食事</Link>
              <Link href="/workouts">筋トレ</Link>
            </div>
          </section>
          <p className="py-16 text-center" role="status">
            記録を読み込んでいます…
          </p>
        </>
      ) : (
        <Journal {...props} />
      )}
    </div>
  );
}
function Journal({ data, today, children, error, mealFailed, workoutFailed }: Props) {
  const { profile, workouts, weights, meals, burns } = data;
  const { prefs, save, photos, failed, plan } = useAppearance(profile?.id);
  const [hash, show] = useState("");
  const [chosen, choose] = useState("");
  const [notice, say] = useState("");
  useEffect(() => {
    function change() {
      show(location.hash);
      window.scrollTo(0, 0);
    }
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const tally = photos && !error ? countRecords({ ...data, photos }, today) : null;
  const day = chosen && chosen <= today ? chosen : today;
  const back = (
    <div className="between avatar-heading">
      <a href="#home" className="inline">
        <Icon name="left" />
        ホーム
      </a>
      <Link href="/weekly-review">週の記録</Link>
    </div>
  );
  if (hash === "#avatar")
    return tally ? (
      <AvatarView
        avatar={prefs.avatar}
        tally={tally}
        name={profile?.name ?? ""}
        save={(avatar) => save({ ...prefs, avatar })}
      />
    ) : (
      <>
        {back}
        <p role="status">{error || (failed ? "記録の内訳を取得できませんでした" : "集計中…")}</p>
      </>
    );
  if (hash === "#appearance")
    return (
      <>
        {back}
        <h1>ホームの表示</h1>
        <label className="display-setting between">
          詳細モード
          <input
            type="checkbox"
            checked={prefs.isDetailedMode}
            onChange={() =>
              say(
                save({ ...prefs, isDetailedMode: !prefs.isDetailedMode })
                  ? "このブラウザに保存しました"
                  : "保存できませんでした",
              )
            }
          />
        </label>
        <p className="note">栄養素別の目安と直近7日間のトレーニング量を表示します。</p>
        <a className="between display-setting" href="#avatar">
          マイアバター
          <Icon name="right" />
        </a>
        <p role="status">{notice}</p>
      </>
    );
  if (hash === "#details")
    return (
      <>
        {back}
        <div className="forest-legacy">{children}</div>
      </>
    );
  if (hash === "#advice")
    return (
      <>
        {back}
        <HomeAdviceCard key={today} today={today} />
      </>
    );
  const monday = shift(day, -((new Date(day + "T12:00:00").getDay() + 6) % 7));
  const marks = new Set([
    ...workouts.map((e) => e.performedAt),
    ...weights.map((e) => e.measuredOn),
    ...meals.map((e) => e.recordedAt),
    ...burns.map((e) => e.performedAt),
    ...(photos ?? []).map((e) => e.capturedAt),
  ]);
  const last = latestWeightEntry(weights, day),
    prior = latestWeightEntry(weights, shift(day, -1));
  const now = last?.measuredOn === day;
  const delta = now && prior ? Math.round((last.weightKg - prior.weightKg) * 10) / 10 : null;
  const guide =
    profile && !data.weightsUnavailable
      ? estimateDailyCalorieGuide({
          ...profile,
          weightKg:
            last?.weightKg ??
            (isBodyWeightKg(profile.startingWeightKg) ? profile.startingWeightKg : undefined),
        })
      : null;
  const g = guide?.status === "ready" ? guide : null;
  const targets = g && profile ? estimateDailyMacroGuide(g, profile.goal) : null;
  const c = summarizeDailyCalories(meals, day),
    m = summarizeDailyMacros(meals, day);
  const kcal = mealFailed || !c.countedMeals ? null : c.calories;
  const macros = (
    [
      ["P", "proteinG", "protein"],
      ["F", "fatG", "fat"],
      ["C", "carbsG", "carbs"],
    ] as const
  ).map(([title, key, k]) => ({ title, val: m.knownCounts[key] ? m[key] : null, max: targets?.[k].maxG }));
  const sessions = workouts.filter((w) => w.performedAt === day);
  const exercises = sessions.flatMap((w) => w.exercises);
  const previous = workouts
    .map((w) => w.performedAt)
    .filter((d) => d < day)
    .sort()
    .at(-1);
  const menu = plan ? getWorkoutDayPlan(plan, day) : null;
  const start = shift(day, -6);
  const volume = prefs.isDetailedMode
    ? workouts
        .filter((w) => w.performedAt >= start && w.performedAt <= day)
        .flatMap((w) => w.exercises)
        .flatMap(setsFor)
        .reduce((n, r) => n + (r.weightKg ?? 0) * (r.reps ?? 0), 0)
    : 0;
  return (
    <>
      <header className="forest-head">
        <Logo href="/dashboard" />
        <label className="date-select">
          {formatDate(day, { weekday: "short" })}
          <Icon name="down" size={16} />
          <input
            aria-label="表示日"
            type="date"
            max={today}
            value={day}
            onChange={(e) => choose(requestedDay("?date=" + e.target.value, today) ?? today)}
          />
        </label>
        <Link href="/settings" aria-label="設定とプロフィール">
          <Icon name="person" size={24} />
        </Link>
      </header>
      <h1 className="sr-only">ホーム</h1>
      {error && <p role="alert">{error}</p>}
      {failed && (
        <p role="status" className="note">
          端末の記録または表示設定を読み込めませんでした。
        </p>
      )}
      <div className="overview">
        <div>
          <section className="morning">
            <Link className="weight-action" href={"/weight/?date=" + day}>
              <span className="inline">
                {last && !now ? "直近の体重" : "体重"}
                <Icon name="right" size={15} />
              </span>
              <strong className="big">
                {last?.weightKg.toFixed(1) ?? "—"} <small>kg</small>
              </strong>
              <span className="compare">
                {delta !== null
                  ? (prior?.measuredOn === shift(day, -1) ? "前日比 " : "前回比 ") +
                    (delta > 0 ? "+" : "") +
                    delta.toFixed(1) +
                    " kg"
                  : now
                    ? "記録済み"
                    : "＋ 体重を記録"}
              </span>
            </Link>
            {tally && <HomeAvatar avatar={prefs.avatar} tally={tally} />}
          </section>
          <div className="week-days">
            {Array.from("月火水木金土日", (label, i) => {
              const d = shift(monday, i);
              return (
                <button
                  key={d}
                  disabled={d > today}
                  aria-pressed={d === day}
                  aria-label={formatDate(d) + (marks.has(d) ? " 記録あり" : "")}
                  onClick={() => choose(d)}
                >
                  {label}
                  <b>{Number(d.slice(-2))}</b>
                  <i data-dot={marks.has(d)} />
                </button>
              );
            })}
          </div>
          {day !== today && (
            <button className="return-day" onClick={() => choose("")}>
              今日に戻る
            </button>
          )}
        </div>
        <div className="readings">
          <section className="measure">
            <div>
              <Link className="inline" href={"/meals/?date=" + day}>
                摂取カロリー
                <Icon name="right" size={15} />
              </Link>
              <strong>
                {fmt(kcal)} <small>kcal</small>
              </strong>
              <Meter amount={kcal} max={g?.maxKcal} />
            </div>
            <Link className="btn secondary" href={"/meals/?date=" + day + "&add=1"}>
              <Icon name="plus" size={17} />
              食事を記録
            </Link>
            <div className="summary">
              {g ? "目安 " + fmt(g.minKcal) + "〜" + fmt(g.maxKcal) + " kcal" : "目安未設定"} ・{" "}
              {macros.map((r) => r.title + " " + fmt(r.val)).join(" / ")} g
            </div>
            {prefs.isDetailedMode && targets && (
              <div className="pfc">
                {macros.map((r) => (
                  <div key={r.title}>
                    {r.title} {fmt(r.val)} / {fmt(r.max)} g<Meter amount={r.val} max={r.max} />
                  </div>
                ))}
              </div>
            )}
            {(m.incompleteMeals > 0 || c.missingMeals > 0 || c.partiallyCountedMeals > 0) && (
              <p className="summary">未入力分を除く合計</p>
            )}
          </section>
          <section className="measure training">
            <div>
              <Link className="inline" href="/workouts/">
                トレーニング
                <Icon name="right" size={15} />
              </Link>
              <strong>
                {workoutFailed
                  ? "—"
                  : exercises.length
                    ? exercises[0].name + (exercises.length > 1 ? " ほか" : "")
                    : (menu?.label ?? "種目を選ぶ")}
              </strong>
              <p className="note">
                {workoutFailed
                  ? "読み込みエラー"
                  : (exercises.length ? exercises.length + "種目 ・ " : "") +
                    (previous
                      ? "前回 " + previous.slice(5).replace("-", "/")
                      : exercises.length
                        ? "記録済み"
                        : "未記録")}
              </p>
            </div>
            <Link className="btn primary" href={"/workouts/?date=" + day}>
              {sessions.length ? "追加" : day === today ? "開始" : "記録"}
              <Icon name="arrow" size={19} />
            </Link>
            {prefs.isDetailedMode && !workoutFailed && (
              <p className="summary">直近7日間の総重量　{fmt(volume)} kg</p>
            )}
          </section>
          <div className="between utility">
            {day === today ? (
              <a href="#details" className="inline">
                <Icon name="list" size={18} />
                今日の詳細
              </a>
            ) : (
              <Link href="/weekly-review">週の記録</Link>
            )}
            <a className="inline" href="#advice">
              {day !== today ? "今日の" : ""}アドバイス
              <Icon name="right" size={16} />
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
