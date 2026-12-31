"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { WorkoutSetNumberField } from "@/components/workouts/workout-set-number-field";
import { WorkoutTimer } from "@/components/workouts/workout-timer";
import { ExerciseArtwork, EditExerciseImage } from "@/components/workouts/exercise-images";
import { getExerciseMotion } from "@/lib/workouts/exercise-motions";
import type { WorkoutSet } from "@/types/workout";

interface WorkoutSetEditorProps {
  exerciseName: string;
  custom?: boolean;
  imageWarning?: string;
  onImageSaved?: () => void;
  cardio: boolean;
  sets: WorkoutSet[];
  previousSets: readonly WorkoutSet[];
  onUpdateSet: (setId: string, patch: Partial<WorkoutSet>) => void;
  onAddSet: () => void;
  onRemoveSet: (setId: string) => void;
  onBack: () => void;
}

const keypadQuery = "(max-width: 639px), (pointer: coarse)";
const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const strengthSetFields = [
  { key: "weightKg", label: "重量", unit: "kg", step: "0.5" },
  { key: "reps", label: "レップ数", unit: "", step: "1" },
] as const;
const cardioSetFields = [
  { key: "durationMinutes", label: "時間", unit: "分", step: "any" },
  { key: "distanceKm", label: "距離", unit: "km", step: "any" },
] as const;

type SetField = (typeof strengthSetFields | typeof cardioSetFields)[number]["key"];
type ActiveField = { setId: string; key: SetField; value: string; replaceOnType: boolean };

function subscribeToKeypadMode(change: () => void) {
  const media = window.matchMedia(keypadQuery);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

function usesNumberPad() {
  return window.matchMedia(keypadQuery).matches;
}

function revealSetControl(scroller: HTMLElement, field: HTMLElement) {
  const { top, bottom } = field.getBoundingClientRect();
  const bounds = scroller.getBoundingClientRect();
  const margin = 8;
  if (top < bounds.top + margin) scroller.scrollTop += top - bounds.top - margin;
  else if (bottom > bounds.bottom - margin) scroller.scrollTop += bottom - bounds.bottom + margin;
}

export function WorkoutSetEditor({ exerciseName, custom, imageWarning, onImageSaved, cardio, sets, previousSets, onUpdateSet, onAddSet, onRemoveSet, onBack }: WorkoutSetEditorProps) {
  const movement = getExerciseMotion(exerciseName);
  const keypadMode = useSyncExternalStore(subscribeToKeypadMode, usesNumberPad, () => false);
  const [selected, setSelected] = useState<ActiveField | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const setFields = cardio ? cardioSetFields : strengthSetFields;
  const [firstField, lastField] = setFields;
  const selectedIndex = sets.findIndex((set) => set.id === selected?.setId);
  const active = keypadMode && selectedIndex >= 0 ? selected : null;
  const activeSetId = active?.setId;
  const activeKey = active?.key;
  const isFinalField = selectedIndex === sets.length - 1 && activeKey === lastField.key;

  useLayoutEffect(() => {
    if (!activeSetId || !activeKey) return;
    const scroller = scrollerRef.current;
    const field = scroller?.querySelector<HTMLButtonElement>('[data-workout-set-field][aria-pressed="true"]');
    if (!scroller || !field) return;

    // Reveal only the selected row. Browser focus scrolling can pan the entire screen.
    field.focus({ preventScroll: true });
    revealSetControl(scroller, field);
  }, [activeSetId, activeKey]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const observer = new ResizeObserver(() => {
      const input = scroller.querySelector<HTMLElement>("[data-workout-set-note]:focus, [data-workout-timer-input]:focus");
      if (input) revealSetControl(scroller, input);
    });
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);

  function selectField(set: WorkoutSet, key: SetField) {
    if (active?.setId === set.id && active.key === key) return;
    setSelected({ setId: set.id, key, value: String(set[key] ?? ""), replaceOnType: true });
  }

  function applyKey(key: string) {
    if (!active) return;
    if (key === "Enter") {
      if (active.key === firstField.key) selectField(sets[selectedIndex], lastField.key);
      else if (!isFinalField) selectField(sets[selectedIndex + 1], firstField.key);
      else {
        // The confirmation key will disappear. Return focus to the last field.
        scrollerRef.current?.querySelector<HTMLButtonElement>('[data-workout-set-field][aria-pressed="true"]')?.focus({ preventScroll: true });
        setSelected(null);
      }
      return;
    }

    const current = active.replaceOnType ? "" : active.value;
    let value: string;
    if (key === "Backspace") value = active.value.slice(0, -1);
    else if (key === ".") {
      if (active.key === "reps" || current.includes(".")) return;
      value = `${current || "0"}.`;
    } else value = `${current === "0" ? "" : current}${key}`;

    const number = value === "" ? undefined : Number(value);
    if (number !== undefined && (!Number.isFinite(number) || (active.key === "reps" && !Number.isSafeInteger(number)))) return;
    setSelected({ ...active, value, replaceOnType: false });
    onUpdateSet(active.setId, { [active.key]: number });
  }

  function handleFieldKey(event: KeyboardEvent<HTMLDivElement>) {
    if (!active || !(event.target instanceof HTMLButtonElement) || event.target.getAttribute("aria-pressed") !== "true") return;
    if (event.altKey || event.ctrlKey || event.metaKey || !/^(\d|\.|Enter|Backspace)$/.test(event.key)) return;
    event.preventDefault();
    applyKey(event.key);
  }

  return <>
    <div ref={scrollerRef} className="exercise-dialog-scroll workout-set-scroll min-h-0 flex-1" onKeyDown={handleFieldKey}>
      <section data-workout-set-editor aria-label={`${exerciseName}のセット入力`} className="px-4 py-5 sm:px-5">
        <button type="button" onClick={onBack} className="mb-2 min-h-11 text-sm font-semibold text-[var(--sage-deep)] underline underline-offset-2">← 種目選択へ戻る</button>
        <div className="flex items-center gap-3">
          <ExerciseArtwork name={exerciseName} className="size-32 sm:size-40" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="min-w-0 break-words text-base font-bold text-[var(--ink)]">{exerciseName}</h2>
              {previousSets.length > 0 && <span className="text-xs leading-5 text-[var(--muted)]">※赤文字は前回の記録です</span>}
            </div>
            {movement.kind !== "custom" && <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{movement.action}</p>}
          </div>
        </div>
        {custom && <div className="mt-1">
          {imageWarning && <p role="alert" className="text-sm text-[var(--coral)]">{imageWarning}</p>}
          <EditExerciseImage key={exerciseName} name={exerciseName} onSaved={onImageSaved} />
        </div>}
        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
          {keypadMode ? "入力欄を選び、✓で次の欄へ。" : "Enterで次の欄へ。"} 入力後は記録画面で保存してください。
        </p>
        <div className="mt-4" onFocusCapture={(event) => {
          if (event.target instanceof HTMLInputElement) setSelected(null);
        }}><WorkoutTimer compact /></div>
        <div className="mt-4 overflow-hidden rounded-lg border border-[var(--line)] bg-white">
          <div className="workout-set-row border-b border-[var(--line)] bg-[var(--sand)] py-2 text-center text-xs font-semibold text-[var(--muted)]">
            <span>#</span>
            {setFields.map(({ key, label, unit }) => <span key={key}>{unit ? `${label}（${unit}）` : label}</span>)}
            <span className="sr-only">削除</span>
          </div>
          <div className="divide-y divide-[var(--line)]">
            {sets.map((set, index) => <div key={set.id} className="workout-set-row py-2">
              <textarea
                data-workout-set-note
                data-workout-set-history-hint={Boolean(previousSets[index]?.note?.trim()) || undefined}
                aria-label={`セット${index + 1}のメモ`}
                placeholder={previousSets[index]?.note?.trim() || `セット${index + 1}のメモ（任意）`}
                rows={1}
                maxLength={500}
                value={set.note ?? ""}
                onFocus={() => setSelected(null)}
                onChange={(event) => onUpdateSet(set.id, { note: event.target.value || undefined })}
                className="form-input col-span-full mb-1 h-11 resize-none px-3 py-[11px] leading-5"
              />
              <span className="metric text-center text-xs font-semibold text-[var(--muted)]">{index + 1}</span>
              {setFields.map(({ key, label, unit, step }) => {
                const isActive = active?.setId === set.id && active.key === key;
                return <WorkoutSetNumberField
                  key={key}
                  autoFocusTarget={key === firstField.key}
                  lastField={key === lastField.key && index === sets.length - 1}
                  value={set[key]}
                  historicalValue={previousSets[index]?.[key]}
                  onCommit={(value) => {
                    if (isActive) setSelected({ ...active, value: String(value ?? ""), replaceOnType: true });
                    onUpdateSet(set.id, { [key]: value });
                  }}
                  previousValue={sets[index - 1]?.[key]}
                  label={`セット${index + 1}の${label}${unit ? ` ${unit}` : ""}`}
                  copyLabel={index > 0 ? `セット${index}の${label}をセット${index + 1}にコピー` : undefined}
                  step={step}
                  touchField={keypadMode ? {
                    active: isActive,
                    value: isActive ? active.value : String(set[key] ?? ""),
                    onSelect: () => selectField(set, key),
                  } : undefined}
                />;
              })}
              <button type="button" disabled={sets.length === 1} onClick={() => {
                if (set.id === activeSetId) setSelected(null);
                onRemoveSet(set.id);
              }} aria-label={`セット${index + 1}を削除`} className="grid size-10 place-items-center text-[var(--muted)] hover:text-[var(--coral)] disabled:opacity-25">
                <Icon name="trash" className="size-4" />
              </button>
            </div>)}
          </div>
          <div className="border-t border-[var(--line)] p-3">
            <Button type="button" variant="secondary" className="w-full text-[var(--sage-deep)]" onClick={() => {
              onAddSet();
              if (keypadMode) return;
              requestAnimationFrame(() => {
                const inputs = scrollerRef.current?.querySelectorAll<HTMLInputElement>("input[data-set-primary]");
                inputs?.[inputs.length - 1]?.focus();
              });
            }}><Icon name="plus" className="size-4" />セットを1つ追加</Button>
          </div>
        </div>
      </section>
    </div>
    {active && <div className="workout-number-pad" role="group" aria-label="セット入力の数字キー">
      {digits.map((digit) => <button key={digit} type="button" onClick={() => applyKey(digit)}>{digit}</button>)}
      <button type="button" className="col-start-1 row-start-4" aria-label="小数点" disabled={active.key === "reps"} onClick={() => applyKey(".")}>.</button>
      <button type="button" className="col-span-2 col-start-2 row-start-4" onClick={() => applyKey("0")}>0</button>
      <button type="button" className="col-start-4 row-start-1" onClick={() => applyKey("Backspace")}>1桁削除</button>
      <button type="button" className="workout-number-pad-next col-start-4 row-span-3 row-start-2" onClick={() => applyKey("Enter")}>
        <Icon name="check" className="size-5" />{isFinalField ? "完了" : "次へ"}
      </button>
    </div>}
  </>;
}
