import { useState } from "react";
import { meals, metric, timeAfter } from "./model";
import { Card, Choices, Field, Icon, Message, type Go } from "./ui";

function Stock() {
  const [remaining, setRemaining] = useState("3");
  const [choice, setChoice] = useState(-1);
  const [time, setTime] = useState("12:00");
  const [date, setDate] = useState("2026-12-15");
  const [grams, setGrams] = useState("350");
  const [resolved, setResolved] = useState<string[]>([]);
  const gap = 5 - 1 - Number(remaining) - resolved.length;
  const valid = remaining !== "" && Number.isInteger(+remaining) && +remaining >= 0 && +remaining <= 5;
  const actions = ["食べた", "人に渡した", "廃棄", "後で確認"];
  return (
    <Card id="stock" title="作り置きの入力漏れ" hint="作ったお弁当は5個。すでに1個を食事に記録しました。">
      <Field
        label="実際の残り（個）"
        value={remaining}
        change={(v) => {
          setRemaining(v);
          setChoice(-1);
        }}
        max={5}
        step={1}
      />
      <Message>
        {!valid || gap < 0
          ? "残数と記録を確認してください。"
          : gap === 0
            ? "残数と記録が一致しました。"
            : "記録と残数に " + gap + " 個の差があります。1個分をどうしましたか？"}
      </Message>
      {valid && gap > 0 && (
        <>
          <Choices items={actions} value={choice} onChange={setChoice} label="残数の差を確認" />
          {choice === 0 && (
            <>
              <Field label="食べた日" value={date} change={setDate} type="date" />
              <div className="sample-row">
                <Field label="時刻" value={time} change={setTime} type="time" />
                <Field label="食べた量 (g)" value={grams} change={setGrams} />
              </div>
            </>
          )}
          {choice === 3 ? (
            <p>記録を変えずに保留しました。</p>
          ) : (
            choice >= 0 && (
              <button
                className="sample-action"
                disabled={choice === 0 && (!date || !time || +grams <= 0)}
                onClick={() => {
                  setResolved([
                    ...resolved,
                    choice === 0
                      ? date + " " + time + " · お弁当 " + grams + " g を記録"
                      : actions[choice] + " · 食事の追加なし",
                  ]);
                  setChoice(-1);
                }}
              >
                {choice === 0 ? "日時と量を確認して反映" : "残数だけに反映"}
              </button>
            )
          )}
        </>
      )}
      {resolved.map((r, i) => (
        <p key={i}>{r}</p>
      ))}
    </Card>
  );
}

export function Meals({ go, setAddedKcal }: { go: Go; setAddedKcal: (k: number) => void }) {
  const [times, setTimes] = useState(["08:00", "12:00", "19:00"]);
  const [enabled, setEnabled] = useState([true, true, true]);
  const [skipped, setSkipped] = useState(false);
  const [later, setLater] = useState(false);
  const [rice, setRice] = useState("300");
  const [chicken, setChicken] = useState("100");
  const [soup, setSoup] = useState("45");
  const [saved, setSaved] = useState<number | null>(null);
  const [editing, setEditing] = useState(true);
  const valid =
    +rice > 0 &&
    +rice <= 2000 &&
    +chicken > 0 &&
    +chicken <= 2000 &&
    soup.trim() &&
    +soup >= 0 &&
    +soup <= 9999;
  const kcal = Math.round(+rice * 1.56 + +chicken * 1.65 + Number(soup));
  const pending = saved === null && enabled[1] && times[1] && !skipped;
  return (
    <>
      <Card
        id="reminder"
        title="食事のリマインダー"
        hint="今日の例では朝食と夕食を記録済みです。通知する食事と時刻を選べます。"
      >
        {meals.map((name, i) => (
          <div className="sample-mealtime" key={name}>
            <label className="sample-toggle">
              <input
                type="checkbox"
                checked={enabled[i]}
                onChange={() => {
                  setEnabled(enabled.map((v, j) => (i === j ? !v : v)));
                  if (i === 1) setLater(false);
                }}
              />
              {name}
            </label>
            <input
              type="time"
              aria-label={name + "の通知時刻"}
              value={times[i]}
              onChange={(e) => {
                setTimes(times.map((v, j) => (i === j ? e.target.value : v)));
                if (i === 1) setLater(false);
              }}
            />
            <span>{i !== 1 || saved !== null ? "記録済み" : pending ? "未記録" : "通知なし"}</span>
          </div>
        ))}
        {pending ? (
          <div className="sample-notice">
            <div className="sample-between">
              <b>
                <Icon name="bell" size={17} /> BodyMake
              </b>
              <small>{later ? timeAfter(times[1], 30) : times[1]}</small>
            </div>
            <strong>昼食の記録がまだありません。</strong>
            <button className="sample-link" onClick={() => go("copy")}>
              昼食を開く →
            </button>
            <div className="sample-row">
              <button
                className="sample-sub"
                disabled={later || times[1] >= "23:30"}
                onClick={() => setLater(true)}
              >
                {later ? "再通知は1回のみ" : times[1] >= "23:30" ? "翌日への延期不可" : "30分後"}
              </button>
              <button className="sample-sub" onClick={() => setSkipped(true)}>
                今回は通知しない
              </button>
            </div>
          </div>
        ) : (
          <Message>
            {saved !== null ? "記録済みのため、昼食の通知を取り消しました。" : "今日の通知はありません。"}
            {skipped && saved === null && (
              <button
                className="sample-link"
                onClick={() => {
                  setSkipped(false);
                  setLater(false);
                }}
              >
                通知の例をやり直す
              </button>
            )}
          </Message>
        )}
      </Card>
      <Card
        id="copy"
        title="昨日の昼食をコピー"
        hint="昨日は白米300 g・鶏むね肉100 g・みそ汁で678 kcal。昨日の記録は変わりません。"
      >
        {editing && (
          <>
            <div className="sample-row">
              <Field label="白米 (g)" value={rice} change={setRice} />
              <Field label="鶏むね肉 (g)" value={chicken} change={setChicken} />
            </div>
            <button className="sample-link" onClick={() => setRice("200")}>
              白米だけ200 gに変更
            </button>
            <Field label="みそ汁 (kcal) · 基準量が不明のため手入力" value={soup} change={setSoup} />
            <Message>
              {valid ? (
                <>
                  今日の昼食　<b>{metric(kcal)} kcal</b>（昨日比 {kcal > 678 ? "+" : ""}
                  {metric(kcal - 678)} kcal）
                </>
              ) : (
                "量とカロリーを確認してください。"
              )}
            </Message>
            <button
              className="sample-action"
              disabled={!valid}
              onClick={() => {
                setSaved(kcal);
                setAddedKcal(kcal);
                setLater(false);
                setEditing(false);
              }}
            >
              {saved === null ? "今日の昼食に反映" : "今日の昼食を更新"}
            </button>
          </>
        )}
        {!editing && saved !== null && (
          <>
            <Message>今日の昼食 1件 · {metric(saved)} kcal。再通知はありません。</Message>
            <div className="sample-row">
              <button className="sample-sub" onClick={() => setEditing(true)}>
                訂正
              </button>
              <button className="sample-action" onClick={() => go("energy")}>
                収支を見る
              </button>
            </div>
          </>
        )}
      </Card>
      <Stock />
    </>
  );
}
