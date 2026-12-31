"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ExerciseMotionIcon } from "@/components/workouts/exercise-motion-icon";
import { registeredExerciseForName } from "@/lib/data/registration-exercise-catalog";
import {
  exerciseImageOwner, imageChanged, prepareExerciseImage, readExerciseImage, watchImageOwner, writeExerciseImage,
} from "@/lib/storage/exercise-images";

type ArtworkProps = ComponentProps<typeof ExerciseMotionIcon>;

export function useImageOwner() {
  return useSyncExternalStore(watchImageOwner, exerciseImageOwner, () => null);
}

function useStoredPhoto(name: string) {
  const owner = useImageOwner();
  const [result, setResult] = useState<{ owner: string; name: string; image: Blob | null; failed: boolean }>();
  useEffect(() => {
    if (!owner) return;
    let version = 0;
    async function reload(event?: Event) {
      if (!owner || (event && (event as CustomEvent<string>).detail !== name)) return;
      const current = ++version;
      try {
        const image = await readExerciseImage(owner, name);
        if (version === current) setResult({ owner, name, image, failed: false });
      } catch {
        if (version === current) setResult({ owner, name, image: null, failed: true });
      }
    }
    void reload();
    window.addEventListener(imageChanged, reload);
    return () => { version++; window.removeEventListener(imageChanged, reload); };
  }, [owner, name]);
  return owner && result?.owner === owner && result.name === name ? result : undefined;
}

function LocalPhoto({ image, className, alt = "" }: { image: Blob; className: string; alt?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const src = URL.createObjectURL(image);
    element.src = src;
    return () => { element.removeAttribute("src"); URL.revokeObjectURL(src); };
  }, [image]);
  // eslint-disable-next-line @next/next/no-img-element -- Local blob URLs are never sent through an image optimizer.
  return <img ref={ref} alt={alt} draggable={false} data-exercise-photo="" className={"shrink-0 rounded-lg bg-white object-contain " + className} />;
}

function CustomArtwork(props: ArtworkProps) {
  const stored = useStoredPhoto(props.name);
  return stored?.image
    ? <LocalPhoto key={stored.owner + stored.name} image={stored.image} className={props.className ?? ""} />
    : <ExerciseMotionIcon {...props} />;
}

export function ExerciseArtwork(props: ArtworkProps) {
  return registeredExerciseForName(props.name) ? <ExerciseMotionIcon {...props} /> : <CustomArtwork {...props} />;
}

interface PhotoInputProps {
  image: Blob | null;
  change: (image: Blob | null) => void;
  onBusy: (busy: boolean) => void;
  disabled?: boolean;
}

export function ExercisePhotoInput({ image, change, onBusy, disabled }: PhotoInputProps) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  async function select(file: File) {
    setError("");
    onBusy(true);
    try {
      const next = await prepareExerciseImage(file);
      if (input.current) change(next);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "画像を読み込めませんでした。");
    } finally {
      if (input.current) onBusy(false);
    }
  }
  return <div className="mt-2">
    {image && <LocalPhoto image={image} className="mb-2 max-h-48 w-full" alt="選んだ種目の画像" />}
    <div className="flex flex-wrap items-center gap-x-5">
      <input ref={input} type="file" accept="image/jpeg,image/png,image/heic,image/heif,image/webp,image/avif,image/gif" hidden
        aria-label="種目の画像ファイル" disabled={disabled} onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          if (file) void select(file);
        }} />
      <button type="button" disabled={disabled} onClick={() => input.current?.click()}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--sage-deep)] disabled:opacity-50">
        <Icon name="camera" className="size-5" />{image ? "画像を変更" : "画像を選ぶ（任意）"}
      </button>
      {image && <button type="button" disabled={disabled} onClick={() => { setError(""); change(null); }}
        className="min-h-11 text-sm text-[var(--coral)]">画像を外す</button>}
    </div>
    <p className="text-xs leading-5 text-[var(--muted)]">画像はこの端末のブラウザにだけ保存します。</p>
    {error && <p role="alert" className="text-xs leading-5 text-[var(--coral)]">{error}</p>}
  </div>;
}

export function EditExerciseImage({ name, disabled, onSaved }: { name: string; disabled?: boolean; onSaved?: () => void }) {
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  return <div className="min-w-0">
    <button type="button" disabled={disabled} aria-label={name + "の画像を編集"} aria-expanded={editing}
      onClick={() => { setNotice(""); setEditing(!editing); }}
      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--sage-deep)] disabled:opacity-50">
      <Icon name="camera" className="size-4" />{editing ? "閉じる" : "画像を編集"}
    </button>
    {editing && <ImageEditor name={name} onSaved={(message) => { setNotice(message); setEditing(false); onSaved?.(); }} />}
    {notice && <p role="status" className="pb-2 text-xs text-[var(--sage-deep)]">{notice}</p>}
  </div>;
}

function ImageEditor({ name, onSaved }: { name: string; onSaved: (notice: string) => void }) {
  const stored = useStoredPhoto(name);
  const [draft, setDraft] = useState<Blob | null>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!stored) return <p role="status" className="text-xs">画像を読み込み中…</p>;
  if (stored.failed) return <p role="alert" className="text-sm">画像を開けませんでした。ブラウザの保存設定を確認してください。</p>;
  return <div className="pb-3">
    <ExercisePhotoInput image={draft === undefined ? stored.image : draft} change={setDraft} onBusy={setBusy} disabled={busy} />
    <Button type="button" size="small" className="mt-3" disabled={busy || draft === undefined} onClick={async () => {
      if (draft === undefined) return;
      setBusy(true);
      try {
        await writeExerciseImage(stored.owner, name, draft);
        onSaved(draft ? "画像を保存しました。" : "画像を外しました。");
      } catch {
        setError("画像の変更を保存できませんでした。ブラウザの空き容量を確認してください。");
      } finally { setBusy(false); }
    }}>{busy ? "処理中…" : "変更を保存"}</Button>
    {error && <p role="alert" className="mt-2 text-sm text-[var(--coral)]">{error}</p>}
  </div>;
}
