"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/form-fields";
import { WorkoutSetEditor } from "@/components/workouts/workout-set-editor";
import { ExerciseArtwork, EditExerciseImage, ExercisePhotoInput, useImageOwner } from "@/components/workouts/exercise-images";
import { Icon } from "@/components/ui/icon";
import { matchesExerciseName, normalizeExerciseSearch, registeredExerciseForName, registrationExercises } from "@/lib/data/registration-exercise-catalog";
import { getExerciseShortEmbedUrl } from "@/lib/data/exercise-short-videos";
import { exerciseEquipmentOrder } from "@/lib/data/exercise-catalog";
import { facilityEquipmentOptions } from "@/lib/data/facility-equipment-options";
import { detectMuscleFocus, fitsWorkoutLocation, recommendExercises, usesRegisteredEquipment } from "@/lib/workouts/workout-recommender";
import { getWorkoutDayPlan, getWorkoutWeek, weekdayLabels } from "@/lib/workouts/workout-split";
import { previousWorkoutSets } from "@/lib/workouts/workout-sets";
import { getWorkoutPreferences } from "@/lib/storage/workout-preferences";
import { loadWorkoutPreferences, storeWorkoutPreferences } from "@/lib/api/workout-preferences-client";
import { bodyMakeClient } from "@/lib/api/client";
import type { FitnessGoal } from "@/types/user";
import type { WorkoutEntry, WorkoutSet } from "@/types/workout";
import { defaultWorkoutPreferences, type WorkoutExerciseCategory, type WorkoutPreferences } from "@/types/workout-preferences";
import { isCloudConfigured } from "@/lib/cloud/config";
import { isFirebaseSelected } from "@/lib/firebase/config";
import { exerciseImageOwner, writeExerciseImage } from "@/lib/storage/exercise-images";
import { lockPageScroll } from "@/lib/utils/lock-page-scroll";

interface ExercisePickerProps {
  onSelect: (exerciseName: string, category?: WorkoutExerciseCategory) => void;
  exerciseName: string;
  exerciseCategory?: WorkoutExerciseCategory | null;
  cardio: boolean;
  sets: WorkoutSet[];
  onUpdateSet: (setId: string, patch: Partial<WorkoutSet>) => void;
  onAddSet: () => void;
  onRemoveSet: (setId: string) => void;
  date: string;
  time: string;
  workouts: WorkoutEntry[];
  firstExercise: boolean;
}

const primaryMuscleCategories = ["胸", "背中", "腕", "肩", "腹筋・体幹", "脚"];
const categoryDisplayName = (category: string) => category === "腹筋・体幹" ? "腹筋" : category;
type TutorialStage = "equipment" | "favorite" | "recommendation" | null;

export function ExercisePicker(props: ExercisePickerProps) {
  // Release all pending selections, previews and edit forms when changing accounts.
  const owner = useImageOwner();
  return <AccountExercisePicker key={owner} {...props} />;
}

function AccountExercisePicker({ onSelect, exerciseName, exerciseCategory, cardio, sets, onUpdateSet, onAddSet, onRemoveSet, date, time, workouts, firstExercise }: ExercisePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditingSets, setIsEditingSets] = useState(false);
  const [query, setQuery] = useState("");
  const [showAllExercises, setShowAllExercises] = useState(false);
  const [customExerciseInput, setCustomExerciseInput] = useState("");
  const [customImage, setCustomImage] = useState<Blob | null>(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageWarning, setImageWarning] = useState("");
  const adding = useRef(false);
  const [customExerciseNotice, setCustomExerciseNotice] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<WorkoutPreferences>(() => isCloudConfigured || isFirebaseSelected ? defaultWorkoutPreferences : getWorkoutPreferences());
  const [showEquipmentEditor, setShowEquipmentEditor] = useState(false);
  const [tutorialStage, setTutorialStage] = useState<TutorialStage>(null);
  const [equipmentInput, setEquipmentInput] = useState("");
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [preferencesError, setPreferencesError] = useState("");
  const [pendingPreferenceWrites, setPendingPreferenceWrites] = useState(0);
  const [goal, setGoal] = useState<FitnessGoal>("maintain");
  const [videoExercise, setVideoExercise] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const videoCloseRef = useRef<HTMLButtonElement>(null);
  const videoOpenerNameRef = useRef<string | null>(null);
  const videoExerciseRef = useRef<string | null>(null);
  const listScrollRef = useRef<HTMLDivElement>(null);
  const savedListScrollRef = useRef(0);
  const firstFavoriteRef = useRef<HTMLButtonElement>(null);
  const recommendationsRef = useRef<HTMLDetailsElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const queryFocus = detectMuscleFocus(query);
  const previousSets = useMemo(() => {
    if (!isEditingSets) return [];
    return previousWorkoutSets(workouts, { name: exerciseName, category: exerciseCategory }, { performedAt: date, performedTime: time });
  }, [date, exerciseCategory, exerciseName, isEditingSets, time, workouts]);

  useEffect(() => {
    videoExerciseRef.current = videoExercise;
    if (videoExercise) videoCloseRef.current?.focus({ preventScroll: true });
    else if (isOpen && videoOpenerNameRef.current) {
      const frame = requestAnimationFrame(() => {
        if (listScrollRef.current) listScrollRef.current.scrollTop = savedListScrollRef.current;
        Array.from(dialogRef.current?.querySelectorAll<HTMLButtonElement>("button[data-exercise-video]") ?? [])
          .find((button) => button.dataset.exerciseVideo === videoOpenerNameRef.current)?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [isOpen, videoExercise]);

  useEffect(() => {
    void bodyMakeClient.getProfile().then((profile) => {
      if (profile) setGoal(profile.goal);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void loadWorkoutPreferences().then((loaded) => {
      if (active) { setPreferences(loaded); setPreferencesError(""); }
    }).catch(() => {
      if (active) setPreferencesError("器具情報を読み込めませんでした。もう一度お試しください。");
    }).finally(() => {
      if (active) setPreferencesReady(true);
    });
    return () => { active = false; };
  }, [isOpen]);

  useEffect(() => {
    if (!firstExercise || new URLSearchParams(window.location.search).get("setup") !== "equipment") return;
    const frame = requestAnimationFrame(() => {
      openerRef.current = document.querySelector<HTMLButtonElement>('[data-equipment-setup-trigger="true"]');
      setActiveCategory("胸");
      setIsOpen(true);
      setShowEquipmentEditor(true);
      setTutorialStage("equipment");
    });
    return () => cancelAnimationFrame(frame);
  }, [firstExercise]);

  useEffect(() => {
    if (!isOpen || tutorialStage !== "favorite") return;
    const frame = requestAnimationFrame(() => {
      firstFavoriteRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeCategory, isOpen, tutorialStage]);

  useEffect(() => {
    if (!isOpen || tutorialStage !== "recommendation") return;
    if (recommendationsRef.current) recommendationsRef.current.open = true;
    const frame = requestAnimationFrame(() => {
      recommendationsRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, tutorialStage]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const unlockPageScroll = lockPageScroll();
    // Focus the close control on phones so opening the list does not open the keyboard.
    const categoryButton = dialogRef.current?.querySelector<HTMLButtonElement>('[data-muscle-category="true"]');
    const initialFocus = window.matchMedia("(min-width: 640px)").matches
      ? dialogRef.current?.querySelector<HTMLInputElement>('input[type="search"]') ?? categoryButton
      : categoryButton ?? dialogRef.current?.querySelector<HTMLButtonElement>("button");
    (initialFocus ?? dialogRef.current?.querySelector<HTMLButtonElement>('[aria-label="種目メニューを閉じる"]'))?.focus({ preventScroll: true });
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (videoExerciseRef.current) setVideoExercise(null);
        else closePicker();
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex="0"]') ?? []).filter((control) => control.getClientRects().length > 0);
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", handleKey);
    return () => {
      unlockPageScroll();
      document.removeEventListener("keydown", handleKey);
      openerRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const visibleFavoriteCount = useMemo(() => new Set([...registrationExercises.map((exercise) => exercise.name), ...preferences.customExercises.map((exercise) => exercise.name)]
    .filter((exercise) => preferences.favoriteExercises.includes(exercise))).size, [preferences.customExercises, preferences.favoriteExercises]);
  const availableEquipment = useMemo(() => [...preferences.facilityEquipment, ...preferences.customEquipment], [preferences.customEquipment, preferences.facilityEquipment]);
  const results = useMemo(() => {
    if (!activeCategory) return [];
    const matchesSearch = (name: string, category: string) => matchesExerciseName(name, query) || category === queryFocus;
    const customMatches = preferences.customExercises
      .filter((exercise) => (activeCategory === "お気に入り" ? preferences.favoriteExercises.includes(exercise.name) : exercise.category === activeCategory)
        && matchesSearch(exercise.name, exercise.category))
      .map((exercise) => exercise.name);
    const matchingExercises = registrationExercises.filter((exercise) =>
      (activeCategory === "お気に入り" ? preferences.favoriteExercises.includes(exercise.name) : exercise.category === activeCategory)
      && (showAllExercises || activeCategory === "お気に入り" || fitsWorkoutLocation(exercise.name, preferences.isGymMember, availableEquipment))
      && matchesSearch(exercise.name, exercise.category) && !customMatches.includes(exercise.name));
    const groups = exerciseEquipmentOrder.map((label) => ({
      label,
      exercises: matchingExercises.filter((exercise) => exercise.group === label).map((exercise) => exercise.name),
    })).filter((group) => group.exercises.length > 0);
    return [...groups, ...(customMatches.length ? [{ label: "自分で追加した種目", exercises: customMatches }] : [])];
  }, [activeCategory, availableEquipment, preferences.customExercises, preferences.favoriteExercises, preferences.isGymMember, query, queryFocus, showAllExercises]);
  const scheduledDay = preferences.splitPlan && date ? getWorkoutDayPlan(preferences.splitPlan, date) : undefined;
  const week = preferences.splitPlan && date ? getWorkoutWeek(preferences.splitPlan, date) : [];
  const suggestions = useMemo(() => recommendExercises({
    goal,
    isGymMember: preferences.isGymMember,
    availableEquipment,
    favorites: preferences.favoriteExercises,
    customExercises: preferences.customExercises,
    workouts,
    selectedCategory: activeCategory ?? "すべて",
    query,
    splitPlan: preferences.splitPlan,
    date,
    limit: 3,
  }), [activeCategory, availableEquipment, date, goal, preferences, query, workouts]);
  const guideExerciseName = useMemo(() => results.flatMap((group) => group.exercises)
    .find((exercise) => usesRegisteredEquipment(exercise, availableEquipment)) ?? results[0]?.exercises[0], [availableEquipment, results]);

  function updatePreferences(patch: Partial<WorkoutPreferences>): Promise<boolean> {
    if (!preferencesReady || preferencesError) return Promise.resolve(false);
    const next = { ...preferences, ...patch };
    setPreferences(next);
    setPendingPreferenceWrites((count) => count + 1);
    const save = saveQueueRef.current.catch(() => {}).then(() => storeWorkoutPreferences(next));
    saveQueueRef.current = save;
    return save.then(() => true).catch(() => {
      setPreferences((current) => current === next ? preferences : current);
      setPreferencesError("登録内容を保存できませんでした。ページを再読み込みしてお試しください。");
      return false;
    }).finally(() => setPendingPreferenceWrites((count) => count - 1));
  }

  function toggleEquipment(equipment: string) {
    const selected = preferences.facilityEquipment.includes(equipment)
      ? preferences.facilityEquipment.filter((item) => item !== equipment)
      : [...preferences.facilityEquipment, equipment];
    void updatePreferences({ facilityEquipment: selected });
  }

  function toggleFavorite(exercise: string) {
    const wasFavorite = preferences.favoriteExercises.includes(exercise);
    const favoriteExercises = preferences.favoriteExercises.includes(exercise)
      ? preferences.favoriteExercises.filter((item) => item !== exercise)
      : [...preferences.favoriteExercises, exercise];
    void updatePreferences({ favoriteExercises }).then((saved) => {
      if (saved && tutorialStage === "favorite" && !wasFavorite) setTutorialStage("recommendation");
    });
  }

  function addCustomEquipment() {
    const value = equipmentInput.trim();
    if (!value || availableEquipment.some((item) => item.toLocaleLowerCase() === value.toLocaleLowerCase())) return;
    void updatePreferences({ customEquipment: [...preferences.customEquipment, value] });
    setEquipmentInput("");
  }

  async function addCustomExercise() {
    const name = customExerciseInput.trim();
    const category = activeCategory;
    if (!name || !category || category === "お気に入り" || !preferencesReady || pendingPreferenceWrites > 0 || preferencesError) return;
    if (imageBusy || adding.current) return;
    const key = normalizeExerciseSearch(name);
    if (!key) { setCustomExerciseNotice("種目名を入力してください。"); return; }
    const alreadyExists = preferences.customExercises.some((exercise) => normalizeExerciseSearch(exercise.name) === key)
      || registrationExercises.some((exercise) => [exercise.name, exercise.previousName].some((label) => label && normalizeExerciseSearch(label) === key));
    if (alreadyExists) { setCustomExerciseNotice("同じ名前の種目が既にあります。一覧から選んでください。"); return; }
    const owner = exerciseImageOwner();
    adding.current = true;
    setImageBusy(true);
    try {
      const saved = await updatePreferences({ customExercises: [...preferences.customExercises, { name, category: category as WorkoutExerciseCategory }] });
      if (!saved) return;
      let warning = "";
      if (customImage) {
        try {
          if (!owner) throw new Error();
          await writeExerciseImage(owner, name, customImage);
        } catch {
          warning = "種目を追加しましたが、画像を保存できませんでした。「画像を編集」から再度お試しください。";
        }
      }
      setCustomExerciseInput("");
      setCustomExerciseNotice("");
      choose(name, category as WorkoutExerciseCategory, warning);
    } finally {
      adding.current = false;
      setImageBusy(false);
    }
  }

  async function removeCustomExercise(name: string) {
    if (!window.confirm("「" + name + "」を自分の種目一覧から削除しますか？ このブラウザの登録画像も削除します。記録したセットは残ります。")) return;
    const owner = exerciseImageOwner();
    const saved = await updatePreferences({
      customExercises: preferences.customExercises.filter((exercise) => exercise.name !== name),
      favoriteExercises: preferences.favoriteExercises.filter((exercise) => exercise !== name),
    });
    if (saved && owner) {
      try { await writeExerciseImage(owner, name, null); }
      catch { setCustomExerciseNotice("種目は削除しましたが、このブラウザの画像を削除できませんでした。"); }
    }
  }

  function choose(exerciseName: string, customCategory?: WorkoutExerciseCategory, warning = "") {
    setCustomImage(null);
    setImageBusy(false);
    setImageWarning(warning);
    const category = customCategory ?? preferences.customExercises.find((exercise) => exercise.name === exerciseName)?.category
      ?? registeredExerciseForName(exerciseName)?.category;
    onSelect(exerciseName, category);
    setIsEditingSets(true);
    setTutorialStage(null);
    setQuery("");
    if (window.matchMedia("(min-width: 640px) and (pointer: fine)").matches) {
      requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLInputElement>("input[data-set-primary]")?.focus({ preventScroll: true }));
    }
  }

  function selectCategory(category: string) {
    setActiveCategory(category);
    setCustomImage(null);
    setImageBusy(false);
    setCustomExerciseInput("");
    setCustomExerciseNotice("");
    if (listScrollRef.current) listScrollRef.current.scrollTop = 0;
    requestAnimationFrame(() => document.getElementById("exercise-category-back")?.focus({ preventScroll: true }));
  }

  function closePicker() {
    setCustomImage(null);
    setImageBusy(false);
    setIsOpen(false);
    setVideoExercise(null);
    setIsEditingSets(false);
    setTutorialStage(null);
  }

  return <>
    <button type="button" aria-haspopup="dialog" data-equipment-setup-trigger={firstExercise || undefined}
      aria-label={exerciseName ? `${exerciseName}を編集` : undefined}
      className={exerciseName ? "text-link min-w-11 shrink-0 justify-center" : firstExercise
        ? "min-h-12 w-full rounded-md bg-[var(--sage-deep)] px-4 py-2 font-semibold text-white hover:bg-[var(--ink)]"
        : "text-link my-1"}
      onClick={(event) => {
        openerRef.current = event.currentTarget;
        setPreferencesReady(false);
        setTutorialStage(null);
        setShowEquipmentEditor(false);
        setShowAllExercises(false);
        setActiveCategory(null);
        setIsEditingSets(Boolean(exerciseName));
        setImageWarning("");
        setVideoExercise(null);
        setQuery("");
        setCustomExerciseInput("");
        setCustomExerciseNotice("");
        setIsOpen(true);
      }}>
      {exerciseName ? "編集" : firstExercise ? "種目を選ぶ" : <><Icon name="plus" className="size-4" />種目を追加</>}
    </button>
    {isOpen ? <div ref={dialogRef} className="exercise-dialog" data-set-editor={isEditingSets || undefined} role="dialog" aria-modal="true" aria-label={videoExercise ? `${videoExercise}の動作動画` : "筋トレ種目を選択"} onClick={(event) => { if (event.target === event.currentTarget && !isEditingSets) { if (videoExercise) setVideoExercise(null); else closePicker(); } }}>
      {videoExercise ? <section className="exercise-dialog-panel">
        <header className="flex shrink-0 items-center justify-between gap-3 bg-[#18181b] px-4 py-3 text-white sm:px-5">
          <div><p className="text-base font-bold">{videoExercise}</p><p className="mt-0.5 text-xs text-white/70">動作説明の動画</p></div>
          <button ref={videoCloseRef} type="button" onClick={() => setVideoExercise(null)} className="min-h-11 rounded-lg border border-white/30 px-3 text-sm font-bold text-white hover:bg-white/10">種目選択に戻る</button>
        </header>
        <div className="min-h-0 overflow-y-auto px-4 py-4 text-center sm:px-5">
          <iframe key={videoExercise} src={getExerciseShortEmbedUrl(videoExercise)} title={`${videoExercise}の動作説明`} className="mx-auto aspect-[9/16] w-full max-w-[300px] rounded bg-black" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen sandbox="allow-scripts allow-same-origin allow-presentation" referrerPolicy="strict-origin-when-cross-origin" />
          <p className="mt-3 text-xs text-[var(--muted)]">動画を閉じると再生が止まります。</p>
        </div>
      </section> : <>
      <section className="exercise-dialog-panel">
        <header className="flex shrink-0 items-center justify-between gap-3 bg-[#18181b] px-4 py-3 text-white sm:px-5"><div><p className="text-base font-bold">{isEditingSets ? (cardio ? "時間・距離を入力" : "重量・レップ数を入力") : tutorialStage === "equipment" ? "ジムの器具を登録" : "種目を選択"}</p><p className="mt-0.5 text-xs text-white/70">{isEditingSets ? "セットごとに入力できます" : `初心者から中級者向けの${registrationExercises.length}種目`}</p></div><button type="button" onClick={closePicker} className="grid size-11 shrink-0 place-items-center rounded-lg border border-white/30 text-sm font-semibold leading-none text-white hover:bg-white/10" aria-label={isEditingSets ? "入力を完了" : "種目メニューを閉じる"}>{isEditingSets ? "完了" : "×"}</button></header>
        {isEditingSets ? <WorkoutSetEditor
          exerciseName={exerciseName}
          custom={preferencesReady && preferences.customExercises.some((item) => item.name === exerciseName)}
          imageWarning={imageWarning}
          onImageSaved={() => setImageWarning("")}
          cardio={cardio}
          sets={sets}
          previousSets={previousSets}
          onUpdateSet={onUpdateSet}
          onAddSet={onAddSet}
          onRemoveSet={onRemoveSet}
          onBack={() => {
            setIsEditingSets(false);
            requestAnimationFrame(() => {
              const back = document.getElementById("exercise-category-back");
              (back ?? dialogRef.current?.querySelector<HTMLButtonElement>('[data-muscle-category="true"]'))?.focus({ preventScroll: true });
            });
          }}
        /> : <div ref={listScrollRef} className="exercise-dialog-scroll min-h-0 flex-1 overscroll-contain">
        {activeCategory === null ? <section aria-label="鍛える部位を選択" className="px-4 py-6 sm:px-5">
          <h2 className="text-base font-bold text-[var(--ink)]">まず鍛える部位を選択</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{primaryMuscleCategories.map((category) => <button key={category} data-muscle-category="true" type="button" onClick={() => selectCategory(category)} className="min-h-16 rounded-lg border border-[var(--line)] bg-white px-3 text-base font-bold text-[var(--ink)] transition-colors hover:border-[var(--sage-deep)] hover:bg-[var(--sage-soft)]">{categoryDisplayName(category)}</button>)}</div>
          <div className="mt-7 border-t border-[var(--line)] pt-5"><p className="mb-3 text-xs font-semibold text-[var(--muted)]">その他の選択</p><div className="flex flex-wrap gap-2">{["お気に入り", "有酸素"].map((category) => <button key={category} type="button" onClick={() => selectCategory(category)} className="min-h-11 rounded border border-[var(--line)] bg-white px-4 text-sm font-semibold text-[var(--sage-deep)]">{category === "お気に入り" ? `${category} ${visibleFavoriteCount}` : category}</button>)}</div></div>
        </section> : <>
        <div className="sticky top-0 z-10 border-b border-[var(--line)] bg-white px-4 py-3 sm:px-5">
          <button id="exercise-category-back" type="button" onClick={() => { setActiveCategory(null); setQuery(""); setCustomImage(null); setImageBusy(false); requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLButtonElement>('[data-muscle-category="true"]')?.focus({ preventScroll: true })); }} className="mb-3 min-h-11 text-sm font-semibold text-[var(--sage-deep)] underline underline-offset-2">← 部位を選び直す</button>
          <h2 className="mb-3 text-base font-bold text-[var(--ink)]">{categoryDisplayName(activeCategory)}の種目</h2>
          <TextInput type="search" aria-label="種目名を検索" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="種目名を検索 例：ベンチプレス" />
          {activeCategory !== "お気に入り" && preferences.isGymMember !== undefined && <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 text-sm text-[var(--muted)]">
            <span>{showAllExercises ? "すべての種目" : preferences.isGymMember ? "ジム向け" : "自宅向け"}</span>
            {(!preferences.isGymMember || availableEquipment.length > 0) && <label className="flex min-h-11 items-center gap-2">
              <input type="checkbox" className="size-4 accent-[var(--sage-deep)]" checked={showAllExercises} onChange={(event) => setShowAllExercises(event.target.checked)} />全種目を表示
            </label>}
          </div>}
        </div>
        <div className="px-4 sm:px-5">
          {activeCategory !== "お気に入り" && <section className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--canvas)] p-4" aria-label={`${categoryDisplayName(activeCategory)}の種目を追加`}>
            <p className="text-sm font-bold text-[var(--ink)]">一覧にない種目を追加</p>
            <TextInput aria-label="追加する種目名" value={customExerciseInput} maxLength={80}
              className="mt-3" disabled={!preferencesReady || Boolean(preferencesError) || imageBusy}
              onChange={(event) => { setCustomExerciseInput(event.target.value); setCustomExerciseNotice(""); }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  if (!event.nativeEvent.isComposing) void addCustomExercise();
                }
              }} placeholder="例：自分のトレーニング名" />
            <ExercisePhotoInput key={activeCategory} image={customImage} change={setCustomImage} onBusy={setImageBusy}
              disabled={!preferencesReady || Boolean(preferencesError) || imageBusy} />
            <Button type="button" onClick={() => void addCustomExercise()}
              disabled={!customExerciseInput.trim() || !preferencesReady || pendingPreferenceWrites > 0 || Boolean(preferencesError) || imageBusy}
              className="mt-3 w-full sm:w-auto">
              <Icon name="plus" className="size-4" />{imageBusy ? "処理中…" : "追加して記録"}
            </Button>
            {customExerciseNotice && <p role="alert" className="mt-2 text-xs text-[var(--coral)]">{customExerciseNotice}</p>}
            {preferencesError && <p role="alert" className="mt-2 text-xs text-[var(--coral)]">{preferencesError}</p>}
          </section>}
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-xs font-semibold leading-5 text-[var(--ink)]">施設の器具 <span className="block text-[var(--muted)] sm:inline">{availableEquipment.length}件登録</span></p>
            <button type="button" aria-expanded={showEquipmentEditor} onClick={() => { if (showEquipmentEditor && tutorialStage === "equipment") setTutorialStage(null); setShowEquipmentEditor((shown) => !shown); }} className="min-h-11 shrink-0 rounded border border-[var(--line)] bg-white px-3 text-xs font-bold text-[var(--sage-deep)]">{showEquipmentEditor ? "器具の編集を閉じる" : "器具を登録・編集"}</button>
          </div>
          {showEquipmentEditor && <section aria-label="施設にある器具を設定" className="mt-3 rounded border border-[var(--line)] bg-white p-3">
            <p className="text-xs leading-5 text-[var(--muted)]">ジムで使える器具を選んでください。あとから変更できます。</p>
            {!preferencesReady && <p role="status" className="mt-2 text-xs text-[var(--muted)]">器具情報を読み込み中…</p>}
            {preferencesError && <p role="alert" className="mt-2 text-xs leading-5 text-[var(--coral)]">{preferencesError}</p>}
            <div className="mt-3 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:grid-cols-3">{facilityEquipmentOptions.map((equipment, index) => <label key={equipment} htmlFor={`facility-equipment-${index}`} className="flex min-h-12 cursor-pointer items-center gap-2 rounded border border-[var(--line)] px-2 py-2 text-xs font-medium leading-5"><input id={`facility-equipment-${index}`} type="checkbox" checked={preferences.facilityEquipment.includes(equipment)} disabled={!preferencesReady || Boolean(preferencesError)} onChange={() => toggleEquipment(equipment)} className="size-4 shrink-0 accent-[var(--sage-deep)]" /><span className="min-w-0 break-words">{equipment}</span></label>)}</div>
            <div className="mt-3 flex gap-2"><TextInput aria-label="その他の施設器具" value={equipmentInput} disabled={!preferencesReady || Boolean(preferencesError)} onChange={(event) => setEquipmentInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addCustomEquipment(); } }} placeholder="その他の器具を入力" /><button type="button" onClick={addCustomEquipment} disabled={!equipmentInput.trim() || !preferencesReady || Boolean(preferencesError)} className="min-h-12 shrink-0 rounded bg-[var(--sage-deep)] px-4 text-xs font-bold text-white disabled:opacity-50">追加</button></div>
            {preferences.customEquipment.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{preferences.customEquipment.map((equipment) => <span key={equipment} className="inline-flex max-w-full items-center rounded bg-[var(--sage-soft)] pl-3 text-xs"><span className="min-w-0 break-words py-2">{equipment}</span><button type="button" onClick={() => void updatePreferences({ customEquipment: preferences.customEquipment.filter((item) => item !== equipment) })} aria-label={`${equipment}を削除`} className="grid size-11 shrink-0 place-items-center text-lg font-bold text-[var(--muted)]">×</button></span>)}</div>}
          </section>}
          <details ref={recommendationsRef} aria-label="入力内容に合わせた種目の提案" className={`mt-3 scroll-mt-28 rounded bg-[var(--sand)] px-3 ${tutorialStage === "recommendation" ? "workout-recommendation-nudge" : ""}`}>
            <summary className="min-h-12 py-3 text-sm font-semibold leading-6 text-[var(--ink)]">お気に入りからおすすめ <span className="text-xs font-normal text-[var(--muted)]">{suggestions.length}件</span></summary>
            <div className="pb-3">
              <section aria-label="週間トレーニングプラン" className="mb-4 rounded border border-[var(--line)] bg-white p-3">
                <p className="text-xs font-bold text-[var(--ink)]">週間メニュー <span className="font-normal text-[var(--muted)]">{preferences.splitPlan ? `週${preferences.splitPlan.trainingDays.length}回` : "未設定"}</span></p>
                {preferences.splitPlan && <>
                  <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1" aria-label="選択日の週の予定">{week.map((day) => <div key={day.date} className={`min-h-16 min-w-16 flex-1 rounded px-1 py-2 text-center ${day.date === date ? "bg-[var(--sage-soft)] text-[var(--sage-deep)]" : "bg-[var(--sand)] text-[var(--muted)]"}`}><span className="block text-[10px] font-bold">{weekdayLabels[day.weekday]}</span><span className="mt-1 block break-words text-[10px] leading-4">{day.label}</span></div>)}</div>
                  <p className="mt-2 text-xs font-semibold text-[var(--ink)]">記録日：{scheduledDay?.label}の日</p>
                </>}
                <p className="mt-2 text-xs text-[var(--muted)]">目標・器具・曜日は「週間メニュー」で変更できます。</p>
              </section>
              <p className="text-xs leading-5 text-[var(--muted)]">目標「{goal === "build-muscle" ? "筋肉を増やす" : goal === "lose-fat" ? "体脂肪を減らす" : "現在の体型を維持する"}」と器具・最近の記録・検索内容に合わせて選びます。</p>
              {suggestions.length ? <div className="mt-3 space-y-2">{suggestions.map((suggestion) => <button key={suggestion.name} type="button" onClick={() => choose(suggestion.name, suggestion.category)} className="flex min-h-12 w-full items-center gap-3 rounded border border-[var(--line)] bg-white px-3 py-3 text-left hover:border-[var(--sage-deep)]"><ExerciseArtwork name={suggestion.name} category={suggestion.category} className="size-16" /><span className="min-w-0"><span className="block break-words text-sm font-bold leading-6 text-[var(--ink)]">{suggestion.name}</span><span className="mt-1 block text-xs leading-5 text-[var(--muted)]">{suggestion.reasons.join("・") || suggestion.category}</span></span></button>)}</div> : <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{scheduledDay?.isRest ? "今日は休みの日です。必要なら下の一覧から手動で種目を選べます。" : visibleFavoriteCount === 0 ? "下の種目に☆を付けると、ここにおすすめが表示されます。" : "お気に入りの中に条件に合う候補がありません。器具設定や検索語を調整してください。"}</p>}
            </div>
          </details>
        </div>
        <div className="px-4 pt-5 sm:px-5">
          {results.length ? <div className="space-y-6">{results.map((group) => <section key={group.label} aria-label={group.label}>
            <h3 className="text-sm font-bold text-[var(--ink)]">{group.label} <span className="font-normal text-[var(--muted)]">{group.exercises.length}件</span></h3>
            <div className="mt-3 overflow-hidden rounded-lg border border-[var(--line)] bg-white">
              {group.exercises.map((exercise, index) => {
                const custom = group.label === "自分で追加した種目";
                return (
                  <div key={exercise} className={index ? "border-t border-[var(--line)]" : ""}>
                    <div className="flex min-h-16 items-stretch">
                      <button type="button" onClick={() => choose(exercise, custom ? undefined : registeredExerciseForName(exercise)?.category)} className="flex min-w-0 flex-1 items-center gap-2 px-3 py-3 text-left transition hover:bg-[var(--sage-soft)] sm:gap-3"><ExerciseArtwork name={exercise} category={preferences.customExercises.find((item) => item.name === exercise)?.category ?? registeredExerciseForName(exercise)?.category} className="size-[72px] sm:size-24" /><span className="min-w-0 flex-1 break-words text-sm font-semibold leading-6 text-[var(--ink)]">{exercise}</span><Icon name="chevron-right" className="size-4 shrink-0 text-[var(--muted)]" /></button>
                      {getExerciseShortEmbedUrl(exercise) && <button type="button" data-exercise-video={exercise} onClick={() => { videoOpenerNameRef.current = exercise; savedListScrollRef.current = listScrollRef.current?.scrollTop ?? 0; setVideoExercise(exercise); }} aria-label={`${exercise}の動作説明をアプリ内で見る`} title="動作動画を見る" className="grid min-h-16 w-11 shrink-0 place-items-center border-l border-[var(--line)] text-[var(--sage-deep)] hover:bg-[var(--sage-soft)] sm:w-12"><Icon name="play" className="size-5" /></button>}
                      <button ref={exercise === guideExerciseName ? firstFavoriteRef : undefined} type="button" disabled={!preferencesReady || Boolean(preferencesError)} aria-label={preferences.favoriteExercises.includes(exercise) ? `${exercise}をお気に入りから削除` : `${exercise}をお気に入りに登録`} aria-pressed={preferences.favoriteExercises.includes(exercise)} onClick={() => toggleFavorite(exercise)} className={`grid min-h-16 w-11 shrink-0 place-items-center border-l border-[var(--line)] text-xl text-[var(--sage-deep)] disabled:opacity-40 sm:w-12 ${tutorialStage === "favorite" && exercise === guideExerciseName ? "workout-favorite-nudge" : ""}`} title="お気に入り">{preferences.favoriteExercises.includes(exercise) ? "★" : "☆"}</button>
                      {custom && <button type="button" disabled={!preferencesReady || pendingPreferenceWrites > 0 || Boolean(preferencesError)} onClick={() => void removeCustomExercise(exercise)} aria-label={`${exercise}を自分の種目一覧から削除`} className="grid min-h-16 w-11 shrink-0 place-items-center border-l border-[var(--line)] text-[var(--muted)] hover:text-[var(--coral)] disabled:opacity-40"><Icon name="trash" className="size-4" /></button>}
                    </div>
                    {custom && <div className="border-t border-[var(--line)] px-3">
                      <EditExerciseImage name={exercise} disabled={!preferencesReady || pendingPreferenceWrites > 0 || Boolean(preferencesError)} />
                    </div>}
                  </div>
                );
              })}
            </div>
          </section>)}</div> : <div className="py-14 text-center"><Icon name="dumbbell" className="mx-auto size-6 text-[#a6ada8]" /><p className="mt-3 text-sm font-semibold text-[var(--ink)]">{activeCategory === "お気に入り" && !query ? "お気に入りはまだありません" : "該当する種目がありません"}</p><p className="mt-2 text-xs leading-5 text-[var(--muted)]">{activeCategory === "お気に入り" ? "種目の☆を押すと、ここからも選べます。" : "一覧にない種目は上の入力欄から追加できます。"}</p></div>}
        </div>
        </>}
        </div>}
        {tutorialStage && <div className="shrink-0 border-t border-[var(--line)] bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 sm:px-5">
          <div key={tutorialStage} className="workout-guide-enter grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 sm:flex sm:gap-3" aria-live="polite">
            <span className="metric shrink-0 rounded bg-[var(--sage-soft)] px-2 py-1 text-xs font-bold text-[var(--sage-deep)]">{tutorialStage === "equipment" ? "1 / 3" : tutorialStage === "favorite" ? "2 / 3" : "3 / 3"}</span>
            <p className="min-w-0 flex-1 text-xs leading-5 text-[var(--ink)]">{tutorialStage === "equipment" ? "使える器具を選びましょう。複数選べます。" : tutorialStage === "favorite" ? activeCategory === null ? "まず部位を選びましょう。次に種目の ☆ を押してお気に入りに登録できます。" : "種目名の右にある ☆ を押して、お気に入りに登録しましょう。" : "☆を付けた種目は、おすすめ候補になります。器具や目標に合うものが表示されます。"}</p>
            {tutorialStage === "equipment" && <button type="button" disabled={availableEquipment.length === 0 || !preferencesReady || pendingPreferenceWrites > 0 || Boolean(preferencesError)} onClick={() => { setActiveCategory(null); setQuery(""); setCustomImage(null); setImageBusy(false); setShowEquipmentEditor(false); setTutorialStage("favorite"); }} className="col-span-2 min-h-11 rounded bg-[var(--sage-deep)] px-3 text-xs font-bold text-white disabled:opacity-40 sm:shrink-0">次へ</button>}
            {tutorialStage === "recommendation" && <button type="button" onClick={() => setTutorialStage(null)} className="col-span-2 min-h-11 rounded bg-[var(--sage-deep)] px-3 text-xs font-bold text-white sm:shrink-0">完了</button>}
          </div>
          <button type="button" onClick={() => setTutorialStage(null)} className="mt-1 min-h-11 text-xs font-medium text-[var(--muted)] underline underline-offset-2">案内を閉じる</button>
        </div>}
      </section>
      </>}
    </div> : null}
  </>;
}
