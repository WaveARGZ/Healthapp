"use client";

import { useEffect, useRef, useState } from "react";
import {
  avatarName,
  clothes,
  eyewear,
  expressions,
  growth,
  hairColors,
  hairstyles,
  skins,
  sources,
  stages,
  type Avatar,
  type Stage,
} from "@/lib/avatar";
import { createContext, useContext, type ReactNode, type ComponentProps } from "react";
import type { Tally } from "@/lib/avatar";
const fmt = (n: number) => n.toLocaleString("ja-JP");
import { AvatarArt } from "./avatar-art";
import { TrailGear } from "./trail-gear";
import { Icon } from "./icon";

type Modal = { title: string; content: ReactNode; size?: string };
type Props = { avatar: Avatar; tally: Tally; name: string; save: (look: Avatar) => boolean };
const Context = createContext<
  (Props & { open: (options: Modal) => void; close: () => void; toast: (message: string) => void }) | null
>(null);
function useJournal() {
  const value = useContext(Context);
  if (!value) throw Error("Avatar context");
  return value;
}
export function AvatarView(props: Props) {
  const [modal, open] = useState<Modal | null>(null);
  const [message, toast] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (modal) ref.current?.showModal();
  }, [modal]);
  return (
    <Context.Provider value={{ ...props, open, close: () => ref.current?.close(), toast }}>
      <AvatarPage />
      <label className="between display-setting">
        ホームにアバターを表示
        <input
          type="checkbox"
          checked={!props.avatar.hidden}
          onChange={() =>
            toast(
              props.save({ ...props.avatar, hidden: !props.avatar.hidden })
                ? "この端末に保存しました"
                : "保存できませんでした",
            )
          }
        />
      </label>
      <p role="status" className="note">
        {message || "外見と表示設定はこのブラウザに保存されます。身体写真はこの端末の記録を数えます。"}
      </p>
      <dialog ref={ref} className="forest-sheet" onClose={() => open(null)} aria-label={modal?.title}>
        <div className="between">
          <h2>{modal?.title}</h2>
          <button type="button" onClick={() => ref.current?.close()}>
            閉じる
          </button>
        </div>
        {modal?.content}
      </dialog>
    </Context.Provider>
  );
}
function Button({
  kind = "primary",
  icon,
  ...props
}: ComponentProps<"button"> & { kind?: string; icon?: "edit" }) {
  return (
    <button type="button" className={"btn " + kind} {...props}>
      {icon && <Icon name={icon} size={17} />}
      {props.children}
    </button>
  );
}
function Tool({
  label,
  name,
  ...props
}: ComponentProps<"button"> & { name: "left" | "right"; label: string }) {
  return (
    <button type="button" aria-label={label} {...props}>
      <Icon name={name} />
    </button>
  );
}
function Segments<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  line?: boolean;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (key: T) => void;
  label: string;
}) {
  return (
    <div role="group" className="segments" aria-label={label}>
      {options.map(([key, text]) => (
        <button type="button" key={key} aria-pressed={key === value} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </div>
  );
}

function Shore() {
  return (
    <svg
      className="shore"
      aria-hidden="true"
      focusable="false"
      width="228"
      height="68"
      viewBox="0 0 228 68"
      preserveAspectRatio="none"
    >
      <path
        fill="var(--horizon-dark)"
        d="M0 68L34 53L45 51L56 45L69 41L79 33L92 30L104 30L110 26L153 27L159 24L179 25L187 23L203 24L228 15V68Z"
      />
      <path
        fill="var(--horizon)"
        d="M55 46L69 41L79 33L92 30L109 30L117 27L151 27L169 25L182 26L190 34L175 36L136 36L124 39L89 38Z"
      />
      <path
        fill="var(--scree)"
        d="M74 38L83 32L125 32L115 36L96 37ZM136 31L168 26L188 29L177 32ZM86 41L108 39L97 42Z"
      />
      <path
        fill="var(--horizon-deep)"
        d="M11 68L42 56L62 51L81 45L93 46L101 41L123 41L139 37L196 34L228 24V68Z"
      />
      <path
        fill="var(--horizon-dark)"
        d="M59 47l-5-17 8 10 1-20 4 19 9-10-7 15ZM193 30l-6-11 7 6 2-19 3 16 8-10-5 14ZM45 51l-5-11 8 8 2-15 2 13 5-3-4 6Z"
      />
    </svg>
  );
}

export function HomeAvatar({ avatar, tally }: Pick<Props, "avatar" | "tally">) {
  if (avatar.hidden) return null;
  const { stage } = growth(tally.total);
  return (
    <a
      href="#avatar"
      className="home-avatar"
      aria-label={"マイアバター、累計" + fmt(tally.total) + "回、" + stage.title}
    >
      <Shore />
      <AvatarArt look={avatar} outfit={stage.id} />
      <span className="home-count">
        累計 <b className="num">{fmt(tally.total)}</b> 回 <Icon name="right" size={13} />
      </span>
    </a>
  );
}

function Breakdown() {
  const { tally } = useJournal();
  return (
    <div className="record-tally">
      <table>
        <caption>
          記録した日数 <b className="num">{fmt(tally.days)}</b> 日
        </caption>
        <thead>
          <tr>
            <th scope="col">種類</th>
            <th scope="col">今日</th>
            <th scope="col">累計</th>
          </tr>
        </thead>
        <tbody>
          {sources.map(([key, label]) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              <td>
                <span className="num">{fmt(tally.byType[key].today)}</span> 回
              </td>
              <td>
                <span className="num">{fmt(tally.byType[key].total)}</span> 回
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">合計</th>
            <td>{fmt(tally.today)} 回</td>
            <td>{fmt(tally.total)} 回</td>
          </tr>
        </tfoot>
      </table>
      <p className="note">
        履歴の1件を1回と数えます。1回の筋トレで何セット行っても、食事に何品入れても1回です。修正では増えず、削除するとその分だけ戻ります。
      </p>
    </div>
  );
}

type ColorKey = "skin" | "shirt" | "hairColor";
function Swatches<K extends ColorKey>({
  look,
  property,
  label,
  options,
  change,
}: {
  look: Avatar;
  property: K;
  label: string;
  options: readonly (readonly [Avatar[K], string])[];
  change: (v: Avatar[K]) => void;
}) {
  return (
    <div className="closet-group" role="group" aria-label={label}>
      <div className="between">
        <h3>{label}</h3>
        <span className="note">{options.find(([key]) => key === look[property])?.[1]}</span>
      </div>
      <div className="swatches">
        {options.map(([key, name]) => (
          <button
            type="button"
            data-swatch={property}
            data-tone={key}
            data-shirt={key}
            data-skin={key}
            aria-label={name}
            title={name}
            key={key}
            aria-pressed={look[property] === key}
            onClick={() => change(key)}
          >
            <span />
          </button>
        ))}
      </div>
    </div>
  );
}

const editorTabs = [
  ["hair", "髪型"],
  ["face", "顔"],
  ["outfit", "ウェア"],
  ["name", "名前"],
] as const;

function AvatarEditor() {
  const { name, avatar, save, tally, toast, close } = useJournal();
  const [error, setError] = useState(false);
  const [draft, set] = useState(avatar);
  const [panel, show] = useState<(typeof editorTabs)[number][0]>("hair");
  const { stage } = growth(tally.total);
  const head = panel === "hair" || panel === "face";
  const update = (patch: Partial<Avatar>) => set((prev) => ({ ...prev, ...patch }));
  return (
    <form
      className="closet"
      onSubmit={(e) => {
        e.preventDefault();
        if (!save({ ...draft, name: draft.name.trim() })) {
          setError(true);
          return;
        }
        close();
        toast("アバターを保存しました");
      }}
    >
      <div className="closet-preview" data-portrait={head}>
        <AvatarArt look={draft} crop={head ? "bust" : "full"} outfit={head ? "tee" : stage.id} />
      </div>
      <Segments label="編集する項目" line options={editorTabs} value={panel} onChange={show} />
      <div className="closet-controls">
        {panel === "hair" && (
          <>
            <div className="closet-group" role="group" aria-label="髪型">
              <div className="between">
                <h3>髪型</h3>
                <span className="note">{hairstyles.find(([key]) => key === draft.hair)?.[1]}</span>
              </div>
              <div className="hair-choices">
                {hairstyles.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-pressed={key === draft.hair}
                    onClick={() => update({ hair: key })}
                  >
                    <AvatarArt look={{ ...draft, hair: key }} outfit="tee" crop="face" />
                  </button>
                ))}
              </div>
            </div>
            <Swatches
              look={draft}
              label="髪の色"
              property="hairColor"
              options={hairColors}
              change={(hairColor) => update({ hairColor })}
            />
          </>
        )}
        {panel === "face" && (
          <>
            <Swatches
              look={draft}
              label="肌の色"
              property="skin"
              options={skins}
              change={(skin) => update({ skin })}
            />
            <div className="closet-group">
              <h3>表情</h3>
              <Segments
                label="表情"
                options={expressions}
                value={draft.expression}
                onChange={(expression) => update({ expression })}
              />
            </div>
            <div className="closet-group">
              <h3>メガネ</h3>
              <Segments
                label="メガネ"
                options={eyewear}
                value={draft.glasses}
                onChange={(glasses) => update({ glasses })}
              />
            </div>
          </>
        )}
        {panel === "outfit" && (
          <>
            <Swatches
              look={draft}
              label="ウェアの色"
              property="shirt"
              options={clothes}
              change={(shirt) => update({ shirt })}
            />
            <p className="note">記録を重ねると、選んだ色を引き継いでウェアや装備が変わります。</p>
          </>
        )}
        {panel === "name" && (
          <div className="closet-group">
            <label className="field">
              <span>アバターの名前</span>
              <input
                type="text"
                maxLength={12}
                value={draft.name}
                onChange={(e) => update({ name: e.currentTarget.value })}
                autoComplete="off"
                placeholder={name}
                aria-describedby="name-help"
              />
            </label>
            <p className="note" id="name-help">
              空欄にするとプロフィールの名前を使います。
            </p>
          </div>
        )}
      </div>
      {error && <p role="alert">このブラウザに保存できませんでした。</p>}
      <div className="actions sticky-actions">
        <Button kind="secondary" onClick={close}>
          キャンセル
        </Button>
        <Button type="submit">保存する</Button>
      </div>
    </form>
  );
}

function Wardrobe({
  selected,
  current,
  select,
}: {
  selected: Stage;
  current: Stage;
  select: (stage: Stage) => void;
}) {
  const { avatar } = useJournal();
  const rail = useRef<HTMLDivElement>(null);
  const index = stages.indexOf(selected);
  useEffect(() => {
    const parent = rail.current;
    const target = parent?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!parent || !target) return;
    const align = () => {
      parent.scrollLeft = target.offsetLeft + (target.offsetWidth - parent.clientWidth) / 2;
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [index]);
  const earlier = stages[index - 1],
    later = stages[index + 1];
  return (
    <section className="wardrobe" aria-label="成長の記録">
      <div className="between">
        <h2>成長の記録</h2>
        <div className="inline">
          <Tool name="left" label="前の姿" disabled={!earlier} onClick={() => select(earlier)} />
          <Tool name="right" label="次の姿" disabled={!later} onClick={() => select(later)} />
        </div>
      </div>
      <div className="outfits" ref={rail} role="group" aria-label="回数ごとの姿を試す">
        {stages.map((s) => (
          <button
            type="button"
            key={s.id}
            onClick={() => select(s)}
            aria-pressed={selected === s}
            aria-label={(s === current ? "現在の姿、" : "") + s.at + "回、" + s.title}
            aria-current={s === current ? "step" : undefined}
          >
            <span className="outfit-sample">
              <TrailGear item={s.id} shirt={avatar.shirt} />
              {s.at > current.at && <Icon name="lock" size={13} />}
            </span>
            <span>
              <b className="num">{s.at}</b>回
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function AvatarPage() {
  const { name, tally, avatar, open } = useJournal();
  const { stage, next, remaining, fraction } = growth(tally.total);
  const [trying, tryOn] = useState<Stage | null>(null);
  const shown = trying ?? stage;
  const preview = shown !== stage;
  const nickname = avatarName(avatar, name);
  const edit = () => {
    tryOn(null);
    open({ title: "アバターを編集", size: "tall", content: <AvatarEditor /> });
  };
  return (
    <div className="avatar-page">
      <div className="between avatar-heading">
        <a className="inline" href="#home">
          <Icon name="left" />
          マイアバター
        </a>
        <Button kind="text" icon="edit" onClick={edit}>
          編集
        </Button>
      </div>
      <section className="avatar-scene" aria-label="記録とアバター">
        <div className="summit-stats">
          <p
            className={Array.from(nickname).length > 5 ? "runner-name long" : "runner-name"}
            title={nickname}
          >
            {nickname}
          </p>
          <span>累計記録</span>
          <strong className="big">
            {fmt(tally.total)} <small>回</small>
          </strong>
          <Button
            kind="text"
            aria-haspopup="dialog"
            onClick={() => open({ title: "記録の内訳", content: <Breakdown /> })}
          >
            内訳を見る
            <Icon name="right" size={15} />
          </Button>
        </div>
        <div className="walker">
          <Shore />
          <AvatarArt look={avatar} outfit={shown.id} />
        </div>
      </section>
      <div className="avatar-body">
        <div className="outfit-caption between">
          <div aria-live="polite" aria-atomic="true">
            <span className="caption">{preview ? shown.at + "回の姿をプレビュー中" : "現在の姿"}</span>
            <h2>{shown.title}</h2>
          </div>
          {preview ? (
            <Button kind="text" onClick={() => tryOn(null)}>
              現在に戻る
            </Button>
          ) : (
            <span className="note">
              今日 <b className="num">{fmt(tally.today)}</b> 回
            </span>
          )}
        </div>
        <section className="milestone">
          {next ? (
            <>
              <div className="between">
                <span>
                  次は<strong>{next.title}</strong>
                </span>
                <span>
                  あと <b className="num">{remaining}</b> 回
                </span>
              </div>
              <div
                className="track"
                role="progressbar"
                aria-label="次の変化までの進み具合"
                aria-valuemin={stage.at}
                aria-valuemax={next.at}
                aria-valuenow={tally.total}
                aria-valuetext={next.at + "回まであと" + remaining + "回"}
              >
                <span style={{ width: 100 * fraction + "%" }} />
              </div>
            </>
          ) : (
            <p>すべての装備がそろいました。</p>
          )}
        </section>
        <Wardrobe selected={shown} current={stage} select={tryOn} />
      </div>
    </div>
  );
}
