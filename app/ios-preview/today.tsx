import Image from "next/image";
import { useState } from "react";
import { Card, Choices, Field, Icon, type Go } from "./ui";
import { metric } from "./model";

function Landscape() {
  return (
    <svg className="sample-scene" aria-hidden="true" viewBox="0 0 360 170" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sky" x2="1" y2=".7">
          <stop stopColor="#133f99" />
          <stop offset="1" stopColor="#3275e8" />
        </linearGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0h360v170H0z" />
      <circle cx="301" cy="47" r="22" fill="#ffda94" />
      <path d="m120 121 65-48 24 7 47-38 41 35 39-26 28 14v110H120Z" fill="#80baff" opacity=".62" />
      <path d="m236 58 20-16 20 17-18-7-9 6-1-5Z" fill="#dceaff" />
      <path d="M50 152q95-68 153-49t100-13l58-20v102H0Z" fill="#275dcc" />
      <path d="M80 170q56-25 114-31t104-20l66-30v86Z" fill="#123e9a" />
      <path
        d="M139 174C184 135 298 149 263 119S215 114 314 96"
        stroke="#d1f6fb"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeDasharray="5 6"
      />
      <circle cx="314" cy="96" r="11" fill="white" opacity=".25" />
      <circle cx="314" cy="96" r="5" fill="#9af6dc" stroke="white" strokeWidth="2.5" />
    </svg>
  );
}

const days = [
  { km: 4.3, active: 410, intake: 1870, walk: null, run: null },
  { km: 6.2, active: 520, intake: 2100, walk: 1.8, run: 2 },
  { km: 7, active: 600, intake: 2000, walk: 2, run: 3 },
];

export function Today({
  go,
  day,
  setDay,
  addedKcal,
  basePath,
}: {
  go: Go;
  day: number;
  setDay: (day: number) => void;
  addedKcal: number;
  basePath: string;
}) {
  const [source, setSource] = useState(0);
  const [manualValues, setManualValues] = useState(days.map(() => ""));
  const manual = manualValues[day];
  const [synced, setSynced] = useState(days.map(() => false));
  const sync = synced[day];
  const d = days[day];
  const intake = d.intake + (day === 2 ? addedKcal : 0);
  const rest = source === 0 ? 1600 : source === 1 ? 1540 : null;
  const burn =
    rest !== null ? d.active + rest : manual.trim() && +manual > 0 && +manual <= 9999 ? +manual : null;
  const diff = burn === null ? null : burn - intake;
  return (
    <>
      <section id="distance" className="sample-panel sample-distance" tabIndex={-1}>
        <Choices
          label="活動の日付"
          items={["14日 月", "15日 火", "16日 水・今日"]}
          value={day}
          onChange={setDay}
        />
        <div className="sample-hero">
          <Landscape />
          <div>
            <h2>
              <Icon name="walk" />
              歩行・ランニング
            </h2>
            <strong>
              {d.km.toFixed(1)} <small>km</small>
            </strong>
            <span>
              {d.walk !== null && d.run !== null ? (
                <>
                  歩行 {d.walk}　走行 {d.run}　種別不明 {metric(d.km - d.walk - d.run)} km
                </>
              ) : (
                "運動の内訳は未取得"
              )}
            </span>
          </div>
        </div>
        <div className="sample-between">
          <span>
            <Icon name="watch" size={17} />
            ヘルスケア · {sync ? "再同期済み 20:05" : "20:00 更新"}
          </span>
          <button
            className="sample-link"
            onClick={() => setSynced(synced.map((v, i) => i === day || v))}
            disabled={sync}
          >
            {sync ? "同期済み" : "再同期"}
          </button>
        </div>
        {sync && <p role="status">日計を更新しました。内訳やマシンの距離は加算しません。</p>}
      </section>
      <section id="energy" className="sample-panel" tabIndex={-1}>
        <div className="sample-between">
          <h2>
            <Icon name="flame" />
            カロリー収支
          </h2>
          <small>kcal</small>
        </div>
        <div className="sample-metrics">
          <div>
            消費<b>{burn === null ? "—" : metric(burn)}</b>
          </div>
          <div>
            摂取<b>{metric(intake)}</b>
          </div>
          <div>
            消費 − 摂取<b>{diff === null ? "未計算" : (diff > 0 ? "+" : "") + metric(diff)}</b>
          </div>
        </div>
        {rest !== null && (
          <>
            <div className="sample-bar">
              <i style={{ width: (100 * d.active) / (rest + d.active) + "%" }} />
            </div>
            <p>
              活動 {d.active}　＋　安静時 {metric(rest)} {source === 1 && "（推定）"}
            </p>
          </>
        )}
        <details>
          <summary>取り込み方法を試す</summary>
          <Choices
            label="消費の取得例"
            items={["自動", "安静時を推定", "未取得"]}
            value={source}
            onChange={setSource}
          />
          {source === 2 && (
            <Field
              label="1日の総消費を手入力（kcal）"
              value={manual}
              change={(value) => setManualValues(manualValues.map((v, i) => (i === day ? value : v)))}
              max={9999}
            />
          )}
          <p>
            {source === 2
              ? "未入力なら収支は未計算です。"
              : "ヘルスケア · " + (sync ? "20:05" : "20:00") + " 更新。運動記録は重ねて足しません。"}
          </p>
        </details>
      </section>
      <button className="sample-panel sample-banner" onClick={() => go("plan")}>
        <Image
          src={basePath + "/images/exercises/v2/bench-press.webp"}
          width={90}
          height={78}
          alt=""
          unoptimized
        />
        <span>
          <small>4週間のパーソナルプラン</small>
          <strong>目標重量から練習を組む</strong>
        </span>
        <Icon name="arrow" size={17} />
      </button>
      <div className="sample-shortcuts">
        {(
          [
            ["rest", "timer", "休憩タイマー"],
            ["reminder", "bell", "食事通知"],
            ["weekly", "progress", "前週比較"],
          ] as const
        ).map(([id, icon, text]) => (
          <button key={id} onClick={() => go(id)}>
            <Icon name={icon} />
            {text}
          </button>
        ))}
      </div>
      <Card id="widget" title="ホーム画面ウィジェット" hint="アイコンから見本の入力画面に直接移動できます。">
        <div className="sample-widget">
          <b>BodyMake.</b>
          <div className="sample-row">
            <button onClick={() => go("repeat")}>
              <Icon name="training" />
              筋トレ
            </button>
            <button onClick={() => go("copy")}>
              <Icon name="food" />
              食事
            </button>
          </div>
        </div>
      </Card>
      <button className="sample-sub" onClick={() => go("list")}>
        全17機能を一覧で見る
      </button>
    </>
  );
}
