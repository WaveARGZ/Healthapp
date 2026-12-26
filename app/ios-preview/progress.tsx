import { useState } from "react";
import { metric, stats, weekdays } from "./model";
import { Card, Choices, Field, Message } from "./ui";

function Comparison() {
  const [until, setUntil] = useState(2);
  const samples = [
    { title: "筋トレ日数", unit: "日", current: [1, 0, 1], last: [0, 1, 0], key: "sum" },
    { title: "平均たんぱく質", unit: "g", current: [110, null, 124], last: [105, 100, 110], key: "mean" },
    { title: "平均体重", unit: "kg", current: [68.6, 68.2, 68.1], last: [68.7, null, 68.9], key: "mean" },
  ] as const;
  return (
    <Card
      id="weekly"
      title="前週と比べる"
      hint="週報のサンプルです。月曜から選択した曜日までを比較し、未記録日は平均から除きます。"
    >
      <Choices
        label="週報の期間"
        items={["月曜のみ", "月〜火", "月〜水"]}
        value={until}
        onChange={setUntil}
      />
      <div className="sample-between">
        <small>今週 12/14〜{14 + until}</small>
        <small>前週 12/7〜{7 + until}</small>
      </div>
      {samples.map(({ title, unit, current, last, key }) => {
        const a = stats([...current], until + 1),
          b = stats([...last], until + 1);
        const diff = Number(((a[key] ?? 0) - (b[key] ?? 0)).toFixed(1));
        const max = Math.max(a[key] ?? 0, b[key] ?? 0, 1);
        return (
          <div key={key + title} className="sample-compare">
            <div className="sample-between">
              <strong>{title}</strong>
              <b>
                {a[key] === null || b[key] === null ? "—" : (diff > 0 ? "+" : "") + metric(diff) + " " + unit}
              </b>
            </div>
            {[a, b].map((v, i) => (
              <div key={i}>
                <small>{i ? "前週" : "今週"}</small>
                <div className="sample-bar">
                  <i style={{ width: (100 * (v[key] ?? 0)) / max + "%" }} />
                </div>
                <span>
                  {v[key] === null ? "—" : metric(Number(v[key].toFixed(1))) + " " + unit} · {v.days}日分
                </span>
              </div>
            ))}
          </div>
        );
      })}
    </Card>
  );
}

function Weight() {
  const [sync, setSync] = useState(false);
  const [manual, setManual] = useState("68.4");
  const [value, setValue] = useState(68.4);
  const weights = [69.1, 68.9, 69, 68.5, 68.6, 68.2, sync ? 68.1 : value];
  const min = Math.min(...weights),
    max = Math.max(...weights);
  const points = weights.map((v, i) => [12 + i * 46, 90 - ((v - min) / (max - min)) * 74]);
  return (
    <Card
      id="weight"
      title="体重の自動入力"
      hint="距離の連携とは別にオンにできます。同日の手入力も残ります。"
    >
      <label className="sample-toggle">
        <input type="checkbox" checked={sync} onChange={() => setSync(!sync)} />
        ヘルスケアの体重を取り込む（見本）
      </label>
      <div className="sample-between">
        <b>{weights[6]} kg</b>
        <small>{sync ? "ヘルスケア · 8:10" : "手入力 · 7:30"}</small>
      </div>
      <svg
        className="sample-chart"
        viewBox="0 0 300 120"
        role="img"
        aria-label={"直近7日間の体重（kg）" + weights.join("、")}
      >
        {[16, 53, 90].map((y) => (
          <path key={y} d={"M12 " + y + "h276"} stroke="#e3eaf1" />
        ))}
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke="#2461c2"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {points.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="4" stroke="#2461c2" fill="white" strokeWidth="2.5" />
            <text x={x} y="113" textAnchor="middle" fill="#5a6c83" fontSize="11">
              {weekdays[(i + 3) % 7]}
            </text>
          </g>
        ))}
      </svg>
      <div className="sample-row">
        <Field label="手入力 · 7:30 (kg)" value={manual} change={setManual} />
        <button
          className="sample-sub"
          disabled={+manual < 1 || +manual > 500 || +manual === value}
          onClick={() => setValue(+manual)}
        >
          手入力を更新
        </button>
      </div>
      {sync && <p>7:30 手入力 {value} kg　→　8:10 自動 68.1 kg。グラフは各日の最新値です。</p>}
    </Card>
  );
}

function Figure({ stage, back }: { stage: number; back: boolean }) {
  const w = stage * 2;
  return (
    <svg viewBox="0 0 130 209" role="img" aria-label={(back ? "背面" : "正面") + "のイラスト " + (stage + 1)}>
      <rect width="130" height="209" rx="12" fill="#e5ebf5" />
      {[40, 74, 108, 142, 176].map((y) => (
        <path key={y} d={"M0 " + y + "h130"} stroke="#fff" strokeWidth="1.5" />
      ))}
      <ellipse cx="65" cy="194" rx="37" ry="5" fill="#cbd8ea" />
      <g fill="#7891b2">
        <rect x="59" y="25" width="12" height="20" rx="4" />
        <ellipse cx="65" cy="21" rx="12" ry="15" />
        <path d="M43 47 20 108M87 47l23 61" stroke="#7891b2" strokeWidth="13" strokeLinecap="round" />
        <path d="M41 106h48l-3 41 3 44H76l-7-44-4-20-4 20-7 44H41l3-44Z" />
      </g>
      <path
        fill={back ? "#294875" : "#436397"}
        d={`M${44 - w} 39 56 35Q65 ${back ? 41 : 58} 74 35L${86 + w} 39 90 61 ${86 - w} 88 90 102H40L${44 + w} 88 40 61Z`}
      />
      <path fill="#1d365c" d="M40 97h50l2 33H69l-4-15-4 15H38Z" />
      {back ? (
        <path d="M54 23q11 6 22 0Q80 4 65 5T54 23" fill="#1d365c" />
      ) : (
        <path d="M53 18 58 15 71 13 77 18Q76 5 65 5T53 18" fill="#1d365c" />
      )}
    </svg>
  );
}
function Photos() {
  const [back, setBack] = useState(0);
  const [dates, setDates] = useState([0, 2]);
  const options = back ? ["12月16日"] : ["10月14日", "11月11日", "12月16日"];
  return (
    <Card id="photos" title="比較する日を選ぶ" hint="写真の代わりにイラストを使っています。">
      <Choices label="撮影方向" value={back} onChange={setBack} items={["正面", "背面"]} />
      {back ? (
        <>
          <div className="sample-single">
            <Figure stage={0} back />
          </div>
          <Message>背面は12月16日の1枚だけです。同じ向きでもう1日分撮ると比較できます。</Message>
        </>
      ) : (
        <div className="sample-row">
          {dates.map((v, i) => (
            <label key={i}>
              {i ? "右" : "左"} · 正面
              <select
                value={v}
                onChange={(e) => setDates(dates.map((d, j) => (i === j ? +e.target.value : d)))}
              >
                {options.map((date, j) => (
                  <option disabled={dates[1 - i] === j} key={date} value={j}>
                    {date}
                  </option>
                ))}
              </select>
              <Figure stage={v} back={false} />
            </label>
          ))}
        </div>
      )}
    </Card>
  );
}
export function Progress() {
  return (
    <>
      <Comparison />
      <Photos />
      <Weight />
    </>
  );
}
