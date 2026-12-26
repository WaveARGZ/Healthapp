import { useEffect, useState } from "react";
import { metric, treadmill, type Segment } from "./model";
import { Card, Choices, Field, Icon, Message } from "./ui";

export function RestTimer() {
  const [left, setLeft] = useState(90);
  const [end, setEnd] = useState<number | null>(null);
  const [alerts, setAlerts] = useState(true);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (end === null) return;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) {
        setDone(true);
        setEnd(null);
      }
    }, 200);
    return () => window.clearInterval(interval);
  }, [end]);
  function start(seconds: number) {
    setDone(false);
    setLeft(seconds);
    setEnd(Date.now() + seconds * 1000);
  }
  return (
    <Card
      id="rest"
      title="ロック画面の休憩タイマー"
      hint="この枠がロック画面の見本です。実際のロック画面には表示されません。"
    >
      <div className="sample-lock">
        <Icon name="lock" size={19} />
        <div>
          <span>
            <Icon name="timer" />
            休憩
          </span>
          <b role="timer">
            {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
          </b>
          <span>{done ? "終了" : end ? "計測中" : left === 90 ? "開始前" : "停止中"}</span>
        </div>
        {done && alerts && <div role="status">BodyMake　休憩タイマーが終了しました。</div>}
      </div>
      <div className="sample-row">
        <button className="sample-action" onClick={() => (end ? setEnd(null) : start(left || 90))}>
          {end ? "一時停止" : left && left !== 90 ? "再開" : "開始"}
        </button>
        <button
          className="sample-sub"
          disabled={done}
          onClick={() => {
            setLeft(left + 30);
            if (end) setEnd(end + 30000);
          }}
        >
          ＋30秒
        </button>
        <button
          className="sample-sub"
          onClick={() => {
            setEnd(null);
            setLeft(90);
            setDone(false);
          }}
        >
          取消
        </button>
      </div>
      <label className="sample-toggle">
        <input type="checkbox" checked={alerts} onChange={(e) => setAlerts(e.target.checked)} />
        終了通知の見本を表示
      </label>
      <button className="sample-link" onClick={() => start(3)}>
        3秒で終了を試す →
      </button>
    </Card>
  );
}

const fields = [
  ["minutes", "時間 (分)"],
  ["incline", "傾斜 (%)"],
  ["speed", "速度 (km/h)"],
] as const;
export function Cardio() {
  const [parts, setParts] = useState<Segment[]>([
    { minutes: "10", incline: "5", speed: "6" },
    { minutes: "10", incline: "0", speed: "9" },
  ]);
  const [kcal, setKcal] = useState("180");
  const [saved, setSaved] = useState(false);
  const [distance, setDistance] = useState(0);
  const [energy, setEnergy] = useState(1);
  const [merged, setMerged] = useState(false);
  const total = treadmill(parts);
  const valid = total && (!kcal || (+kcal >= 0 && +kcal <= 9999));
  function clear() {
    setSaved(false);
    setMerged(false);
  }
  const km = total ? metric(total.km) + " km" : "—";
  const cal = kcal ? kcal + " kcal" : "未入力";
  return (
    <>
      <Card id="treadmill" title="トレッドミル" hint="速度や傾斜を変えたところで区間を追加できます。">
        {parts.map((part, i) => (
          <fieldset key={i}>
            <div className="sample-between">
              <h3>区間 {i + 1}</h3>
              {parts.length > 1 && (
                <button
                  className="sample-link"
                  aria-label={"区間" + (i + 1) + "を削除"}
                  onClick={() => {
                    setParts(parts.filter((_, j) => i !== j));
                    clear();
                  }}
                >
                  削除
                </button>
              )}
            </div>
            <div className="sample-row">
              {fields.map(([key, label]) => (
                <Field
                  key={key}
                  label={label}
                  value={part[key]}
                  min={key === "incline" ? -10 : 0}
                  change={(v) => {
                    setParts(parts.map((p, j) => (i === j ? { ...p, [key]: v } : p)));
                    clear();
                  }}
                />
              ))}
            </div>
          </fieldset>
        ))}
        <button
          className="sample-link"
          onClick={() => {
            setParts([...parts, { ...parts[parts.length - 1] }]);
            clear();
          }}
        >
          ＋ 区間を追加
        </button>
        <Field
          label="マシン表示の合計消費（kcal、任意）"
          value={kcal}
          change={(v) => {
            setKcal(v);
            clear();
          }}
        />
        <Message>
          {valid ? (
            <>
              合計{" "}
              <b>
                {metric(total.minutes)}分 · {km}
              </b>
              　{cal}
            </>
          ) : (
            "区間の時間・速度・傾斜と消費量を確認してください。"
          )}
        </Message>
        <button className="sample-action" disabled={!valid || saved || merged} onClick={() => setSaved(true)}>
          {merged ? "時計の記録と統合済み" : saved ? "運動履歴に1件反映済み" : "見本の運動履歴に反映"}
        </button>
        {saved && <p>日計はそのままです。下で時計の記録とまとめられます。</p>}
      </Card>
      <Card
        id="merge"
        title="マシンと時計をまとめる"
        hint="終了画面の読み取り例と、同じ時間帯の時計の記録です。採用する値を選べます。"
      >
        <div className="sample-lcd">
          <small>マシン · 18:00開始</small>
          <strong>
            {km}　{cal}
          </strong>
        </div>
        <p>時計 · 18:01開始　{total && metric(total.minutes)}分　2.42 km　165 kcal</p>
        <h3>距離</h3>
        <Choices
          label="距離の採用元"
          items={["マシン " + km, "時計 2.42 km"]}
          value={distance}
          onChange={(i) => {
            setDistance(i);
            setMerged(false);
          }}
        />
        <h3>消費量</h3>
        <Choices
          label="消費量の採用元"
          items={["マシン " + cal, "時計 165 kcal"]}
          value={energy}
          onChange={(i) => {
            setEnergy(i);
            setMerged(false);
          }}
        />
        <button className="sample-action" disabled={merged || !valid} onClick={() => setMerged(true)}>
          1件にまとめる
        </button>
        {merged && (
          <Message>
            トレッドミル 1件 · {distance ? "2.42 km" : km} · {energy ? "165 kcal" : cal}
            。同期済みの日計には加算しません。
          </Message>
        )}
      </Card>
    </>
  );
}
