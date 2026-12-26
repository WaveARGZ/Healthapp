import Image from "next/image";
import { useState } from "react";
import { exercises, makePlan, metric, results, weekdays, type Result } from "./model";
import { Card, Field, Message } from "./ui";

const initialPlan = () => ({
  max: "100",
  goal: "110",
  step: "2.5",
  date: "2026-12-14",
  days: [0, 3],
  outcomes: Array<Result>(8).fill("未入力"),
});

export function Plan({ basePath }: { basePath: string }) {
  const [exercise, setExercise] = useState(0);
  const [plans, setPlans] = useState(exercises.map(initialPlan));
  const plan = plans[exercise];
  const { max, goal, step, date, outcomes, days } = plan;
  function edit(change: Partial<typeof plan>) {
    setPlans(plans.map((p, i) => (i === exercise ? { ...p, ...change } : p)));
  }
  function resultAt(i: number, result: Result) {
    edit({
      outcomes: outcomes.map((r, j) => (i === j ? result : j > i && result === "痛みあり" ? "未入力" : r)),
    });
  }
  const rows = !date
    ? "測定日を選んでください。"
    : days.length !== 2
      ? "練習する曜日を2日選んでください。"
      : makePlan(+max, +goal, +step, outcomes);
  const image = ["bench-press", "barbell-squat", "barbell-deadlift"][exercise];
  return (
    <Card
      id="plan"
      title="4週間のパーソナルプラン"
      hint="経験のある成人向けの架空の例です。痛みがある場合は中止してください。"
    >
      <div className="sample-plan">
        <Image
          src={basePath + "/images/exercises/v2/" + image + ".webp"}
          width={100}
          height={84}
          unoptimized
          alt=""
        />
        <label>
          種目
          <select value={exercise} onChange={(e) => setExercise(+e.target.value)}>
            {exercises.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="sample-row">
        <Field
          label="実測MAX (kg)"
          value={max}
          change={(v) => edit({ max: v, outcomes: initialPlan().outcomes })}
        />
        <Field label="目標 (kg)" value={goal} change={(v) => edit({ goal: v })} />
        <label>
          刻み (kg)
          <select
            value={step}
            onChange={(e) => edit({ step: e.target.value, outcomes: initialPlan().outcomes })}
          >
            {["0.5", "1", "1.25", "2.5", "5", "10"].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <details>
        <summary>測定日と曜日　{days.map((i) => weekdays[i]).join("・")}</summary>
        <Field type="date" label="MAX測定日" value={date} change={(v) => edit({ date: v })} />
        <div className="sample-days">
          {weekdays.map((d, i) => (
            <button
              key={d}
              aria-pressed={days.includes(i)}
              onClick={() =>
                edit({ days: days.includes(i) ? days.filter((n) => n !== i) : [...days, i].sort() })
              }
            >
              {d}
            </button>
          ))}
        </div>
        <p>実測MAXと刻みを変更すると、この種目の練習結果をクリアします。</p>
      </details>
      {typeof rows === "string" ? (
        <Message>{rows}</Message>
      ) : (
        <>
          <Message>
            目標まであと <b>{metric(+goal - +max)} kg</b>　次の節目は {metric(Math.min(+max + +step, +goal))}{" "}
            kg
          </Message>
          <p>結果を選ぶと、次の同じ目的の練習が変わります。余裕ありは全セット完了・余力2回以上です。</p>
          {rows.map(
            (row, i) =>
              row && (
                <div key={i} className="sample-session">
                  {i % 2 === 0 && <h3>{i / 2 + 1}週目</h3>}
                  <div className="sample-between">
                    <div>
                      <small>
                        {weekdays[days[i % 2]]}曜 · {row.purpose}
                      </small>
                      <strong>
                        {row.kg} kg × {row.reps}回 × 3セット
                      </strong>
                    </div>
                    <select
                      aria-label={Math.floor(i / 2) + 1 + "週目 " + row.purpose + "の結果"}
                      value={row.result}
                      onChange={(e) => resultAt(i, e.target.value as Result)}
                    >
                      {results.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  {row.result !== "未入力" && (
                    <p role="status">
                      {row.result === "痛みあり"
                        ? row.reason
                        : i >= 6
                          ? "4週目の結果を反映。次の計画は振り返り後に作ります。"
                          : row.reason + "　" + row.kg + " → " + row.next + " kg"}
                    </p>
                  )}
                </div>
              ),
          )}
          {outcomes.includes("痛みあり") && (
            <Message>
              状態と実績を確認するまで練習は中止です。操作をやり直すには、該当の結果を「未入力」に戻してください。
            </Message>
          )}
          <p>最大重量への挑戦は予定に含みません。達成判定には実測MAXだけを使います。</p>
        </>
      )}
    </Card>
  );
}
