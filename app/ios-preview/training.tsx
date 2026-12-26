import { useState } from "react";
import { Plan } from "./plan";
import { Cardio, RestTimer } from "./cardio";
import { exercises, timeAfter, weekdays } from "./model";
import { Card, Choices, Field, Message, type Go } from "./ui";

function Repeat({ recorded }: { recorded: (value: boolean) => void }) {
  const [started, setStarted] = useState(false);
  const [reps, setReps] = useState(["", "", ""]);
  const [done, setDone] = useState([false, false, false]);
  const workout = [
    ["ベンチプレス", 80, 8],
    ["インクラインプレス", 50, 10],
    ["ダンベルフライ", 12, 12],
  ] as const;
  const volume = workout.reduce((sum, [, kg], i) => sum + (done[i] ? kg * +reps[i] : 0), 0);
  return (
    <Card id="repeat" title="前回の胸トレを再利用" hint="種目と重量をコピー。回数は今回の分だけ入力します。">
      {!started ? (
        <>
          <p>12月9日 · ベンチプレスを含む3種目</p>
          <button className="sample-action" onClick={() => setStarted(true)}>
            前回のメニューを呼び出す
          </button>
        </>
      ) : (
        <>
          {workout.map(([name, kg, prev], i) => (
            <div className="sample-set" key={name}>
              <div>
                <strong>{name}</strong>
                <small>
                  {kg} kg · 前回 {prev}回
                </small>
              </div>
              <Field
                label="今回の回数"
                value={reps[i]}
                change={(v) => {
                  const values = [...reps];
                  values[i] = v;
                  setReps(values);
                  const flags = [...done];
                  flags[i] = false;
                  setDone(flags);
                  recorded(flags.some(Boolean));
                }}
              />
              <label className="sample-toggle">
                <input
                  type="checkbox"
                  disabled={!Number.isInteger(+reps[i]) || +reps[i] < 1 || +reps[i] > 999}
                  checked={done[i]}
                  onChange={() => {
                    const flags = [...done];
                    flags[i] = !flags[i];
                    setDone(flags);
                    recorded(flags.some(Boolean));
                  }}
                />
                完了
              </label>
            </div>
          ))}
          <Message>
            完了 {done.filter(Boolean).length} セット · 総重量 {volume} kg
          </Message>
        </>
      )}
    </Card>
  );
}

function PersonalBest() {
  const [lift, setLift] = useState(0);
  const [kg, setKg] = useState("80");
  const [reps, setReps] = useState("10");
  const [entry, setEntry] = useState<{ kg: number; reps: number } | null>(null);
  const previous = [
    [100, 80, 8],
    [120, 90, 6],
    [140, 100, 5],
  ][lift];
  const valid = +kg > 0 && +kg <= 999 && +reps > 0 && +reps <= 999 && Number.isInteger(+reps);
  const previousReps = +kg === previous[1] ? previous[2] : +kg === previous[0] ? 1 : null;
  const best = entry && entry.kg === +kg ? Math.max(previousReps ?? 0, entry.reps) : previousReps;
  return (
    <Card id="best" title="種目別の自己ベスト">
      <label>
        種目
        <select
          value={lift}
          onChange={(e) => {
            const i = +e.target.value;
            setLift(i);
            setEntry(null);
            setKg(["80", "90", "100"][i]);
          }}
        >
          {exercises.map((name, i) => (
            <option value={i} key={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className="sample-metrics">
        <div>
          最高重量<b>{Math.max(previous[0], entry?.kg ?? 0)} kg</b>
        </div>
        <div>
          {kg || "—"} kgで最多<b>{best === null ? "記録なし" : best + "回"}</b>
        </div>
      </div>
      <div className="sample-row">
        <Field label="完了した重量 (kg)" value={kg} change={setKg} />
        <Field label="回数" value={reps} change={setReps} />
      </div>
      <div className="sample-row">
        <button
          className="sample-action"
          disabled={!valid}
          onClick={() => setEntry({ kg: +kg, reps: +reps })}
        >
          {entry ? "セットを訂正" : "完了セットを追加"}
        </button>
        {entry && (
          <button className="sample-sub" onClick={() => setEntry(null)}>
            削除
          </button>
        )}
      </div>
      {entry && (
        <Message>
          {entry.kg} kg × {entry.reps}回　
          {entry.kg > previous[0]
            ? "最高重量を更新"
            : entry.kg !== previous[1] && entry.kg !== previous[0]
              ? "この重量で初記録"
              : entry.reps > (entry.kg === previous[0] ? 1 : previous[2])
                ? "最多回数を更新"
                : "自己ベストは据え置き"}
        </Message>
      )}
    </Card>
  );
}

function Replay() {
  const [time, setTime] = useState("19:00");
  const [food, setFood] = useState(true);
  const [warmup, setWarmup] = useState(true);
  const [planned, setPlanned] = useState(false);
  const [eaten, setEaten] = useState(false);
  return (
    <Card
      id="replay"
      title="自己ベストの日を再現"
      hint="12月9日 18:00 · ベンチプレス 100 kg。前回の時刻をもとに、次の予定を組みます。"
    >
      <Field
        label="次の開始時刻"
        type="time"
        value={time}
        change={(v) => {
          setTime(v);
          setPlanned(false);
        }}
      />
      <label className="sample-toggle">
        <input
          type="checkbox"
          checked={food}
          onChange={() => {
            setFood(!food);
            setPlanned(false);
          }}
        />
        16:00 おにぎり → {timeAfter(time, -120)}
      </label>
      <label className="sample-toggle">
        <input
          type="checkbox"
          checked={warmup}
          onChange={() => {
            setWarmup(!warmup);
            setPlanned(false);
          }}
        />
        17:45 準備セット → {timeAfter(time, -15)}
      </label>
      <button
        className="sample-sub"
        disabled={planned || !time || (!food && !warmup)}
        onClick={() => {
          setPlanned(true);
          setEaten(false);
        }}
      >
        予定を作る
      </button>
      {planned && (
        <Message>
          {time} 開始の予定を作りました。
          {food &&
            (eaten ? (
              "間食を確認済みです。"
            ) : (
              <>
                食事は未確定です。
                <button className="sample-link" onClick={() => setEaten(true)}>
                  食べたときに確定
                </button>
              </>
            ))}
        </Message>
      )}
    </Card>
  );
}

export function Training({ basePath, go }: { basePath: string; go: Go }) {
  const [recorded, setRecorded] = useState(false);
  const [days, setDays] = useState([0, 2, 4]);
  const [time, setTime] = useState("20:00");
  const [on, setOn] = useState(true);
  const [page, setPage] = useState(0);
  return (
    <>
      <div className="sample-jump">
        {[
          ["plan", "プラン"],
          ["rest", "タイマー"],
          ["treadmill", "有酸素"],
          ["repeat", "前回の記録"],
          ["best", "自己ベスト"],
        ].map(([id, label]) => (
          <button className="sample-sub" key={id} onClick={() => go(id)}>
            {label}
          </button>
        ))}
      </div>
      <Plan basePath={basePath} />
      <RestTimer />
      <Cardio />
      <Repeat recorded={setRecorded} />
      <PersonalBest />
      <Card id="workout-alert" title="運動日の記録通知" hint="曜日を選択し、通知時刻の状態を確認できます。">
        <div className="sample-days">
          {weekdays.map((d, i) => (
            <button
              key={d}
              aria-pressed={days.includes(i)}
              onClick={() => setDays(days.includes(i) ? days.filter((n) => n !== i) : [...days, i])}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="sample-row">
          <Field type="time" label="通知時刻" value={time} change={setTime} />
          <label className="sample-toggle">
            <input type="checkbox" checked={on} onChange={() => setOn(!on)} />
            通知オン
          </label>
        </div>
        <Choices label="確認する日" items={["今日（水）", "明日（木）"]} value={page} onChange={setPage} />
        <Message>
          {!on || !time
            ? "通知なし"
            : !days.includes(2 + page)
              ? "休養日なので通知なし"
              : !page && recorded
                ? "記録済みなので通知なし"
                : time + "　今日の筋トレの記録がまだありません。"}
        </Message>
      </Card>
      <Replay />
    </>
  );
}
