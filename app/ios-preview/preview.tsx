"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon, type Go } from "./ui";
import { Today } from "./today";
import { Training } from "./training";
import { Meals } from "./meals";
import { Progress } from "./progress";

const tabs = [
  ["home", "ホーム", "今日の活動"],
  ["training", "筋トレ", "トレーニング"],
  ["food", "食事", "食事とリマインダー"],
  ["progress", "進捗", "からだの変化"],
  ["list", "機能一覧", "すべての新機能"],
] as const;

const features = [
  ["distance", 0, "歩行・ランニング距離の自動登録"],
  ["energy", 0, "消費カロリーの自動入力"],
  ["treadmill", 1, "トレッドミルの区間記録"],
  ["reminder", 2, "朝昼晩の記録リマインダー"],
  ["plan", 1, "目標重量別のパーソナルプラン"],
  ["rest", 1, "ロック画面の休憩タイマー"],
  ["copy", 2, "食事をコピーして量を調整"],
  ["weekly", 3, "前週との比較"],
  ["best", 1, "種目別の自己ベスト"],
  ["repeat", 1, "前回のトレーニングを再利用"],
  ["photos", 3, "身体写真の比較日を選択"],
  ["weight", 3, "体重の自動入力"],
  ["widget", 0, "ホーム画面ウィジェット"],
  ["workout-alert", 1, "運動日の記録通知"],
  ["replay", 1, "自己ベストの日を再現"],
  ["stock", 2, "作り置きの残数で入力漏れを発見"],
  ["merge", 1, "マシンの写真と時計の記録を統合"],
] as const;

function Index({ go }: { go: Go }) {
  return (
    <>
      {["初回候補", "次回候補", "将来の候補", "検討中"].map((name, group) => (
        <section key={name} className="sample-panel sample-index">
          <h2>{name}</h2>
          {features.map(
            ([id, tab, label], i) =>
              (i < 8 ? 0 : i < 11 ? 1 : i < 13 ? 2 : 3) === group && (
                <button key={id} onClick={() => go(id)}>
                  <Icon name={tabs[tab][0]} />
                  {label}
                  <Icon name="arrow" size={16} />
                </button>
              ),
          )}
        </section>
      ))}
    </>
  );
}

function SampleApp({ basePath, reset }: { basePath: string; reset: () => void }) {
  const [tab, setTab] = useState(0);
  const [target, setTarget] = useState({ id: "" });
  const [addedKcal, setAddedKcal] = useState(0);
  const [day, setDay] = useState(2);
  const [confirm, setConfirm] = useState(false);
  const go: Go = (id) => {
    const feature = features.find((f) => f[0] === id);
    const index = feature ? feature[1] : tabs.findIndex((t) => t[0] === id);
    if (index < 0) return;
    setConfirm(false);
    setTab(index);
    setTarget({ id: feature ? id : "sample-title" });
  };
  useEffect(() => {
    if (!target.id) return;
    const item = document.getElementById(target.id);
    item?.focus({ preventScroll: true });
    if (target.id === "sample-title") window.scrollTo(0, 0);
    else item?.scrollIntoView({ block: "start" });
  }, [target]);

  return (
    <div className="ios-sample">
      <header className="sample-head">
        <div>
          <Link href="/bodymake" prefetch={false} aria-label="BodyMake ホーム">
            BodyMake<span>.</span>
          </Link>
          <span className="sample-badge">iOS版の見本</span>
          <button onClick={() => setConfirm(!confirm)} aria-expanded={confirm}>
            <Icon name="reset" size={16} />
            リセット
          </button>
        </div>
      </header>
      <main>
        {confirm && (
          <div className="sample-panel sample-reset">
            <strong>見本を最初の状態に戻しますか？</strong>
            <div className="sample-row">
              <button className="sample-sub" onClick={() => setConfirm(false)}>
                キャンセル
              </button>
              <button className="sample-action" onClick={reset}>
                最初に戻す
              </button>
            </div>
          </div>
        )}
        <h1 tabIndex={-1} id="sample-title">
          {tabs[tab][2]}
        </h1>
        <p className="sample-caption">サンプル専用です。保存・端末連携・実際の通知は行いません。</p>
        <div hidden={tab !== 0}>
          <Today go={go} day={day} setDay={setDay} addedKcal={addedKcal} basePath={basePath} />
        </div>
        <div hidden={tab !== 1}>
          <Training basePath={basePath} go={go} />
        </div>
        <div hidden={tab !== 2}>
          <Meals
            setAddedKcal={(kcal) => {
              setDay(2);
              setAddedKcal(kcal);
            }}
            go={(id) => {
              if (id === "energy") setDay(2);
              go(id);
            }}
          />
        </div>
        <div hidden={tab !== 3}>
          <Progress />
        </div>
        <div hidden={tab !== 4}>
          <Index go={go} />
        </div>
        <Link className="sample-exit" href="/bodymake" prefetch={false}>
          見本を終了してBodyMakeに戻る
        </Link>
      </main>
      <nav aria-label="見本の画面">
        <div>
          {tabs.map(([name, label], i) => (
            <button key={name} aria-current={i === tab ? "page" : undefined} onClick={() => go(name)}>
              <Icon name={name} size={23} />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function Preview({ basePath }: { basePath: string }) {
  const [revision, setRevision] = useState(0);
  return (
    <SampleApp
      key={revision}
      basePath={basePath}
      reset={() => {
        setRevision((r) => r + 1);
        window.scrollTo(0, 0);
      }}
    />
  );
}
