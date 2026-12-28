"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { isSoftwareKeyboardOpen } from "@/lib/utils/mobile-viewport";

/** Observe the visible screen without moving focus, scrolling, or changing form values. */
export function MobileViewport({ children }: { children: ReactNode }) {
  const [viewport, setViewport] = useState({ height: 0, top: 0, keyboard: false, setKeyboard: false, editing: false });

  useEffect(() => {
    const visual = window.visualViewport;
    let baselineHeight = window.innerHeight;
    let lastWidth = window.innerWidth;
    let keyboardOpen = false;
    let dismissedKeyboardAt: Element | null = null;
    let frame = 0;

    function update() {
      const active = document.activeElement;
      const dialog = document.querySelector(".exercise-dialog");
      const setEditorOpen = dialog?.hasAttribute("data-set-editor") ?? false;
      const editingSetText = (active instanceof HTMLTextAreaElement && active.hasAttribute("data-workout-set-note")) ||
        (active instanceof HTMLInputElement && active.hasAttribute("data-workout-timer-input"));
      // Sets use the fixed number pad. Notes and timer settings use the device keyboard.
      if (setEditorOpen && !editingSetText && !keyboardOpen) return;
      const height = Math.round(visual?.height ?? window.innerHeight);
      const scale = visual?.scale ?? 1;
      const textInputFocused = active instanceof HTMLTextAreaElement ||
        (active instanceof HTMLInputElement && ["text", "search", "email", "password", "number", "tel", "url"].includes(active.type)) ||
        (active instanceof HTMLElement && active.isContentEditable);
      if (Math.abs(lastWidth - window.innerWidth) > 80) {
        baselineHeight = window.innerHeight;
        keyboardOpen = false;
        dismissedKeyboardAt = null;
      }
      lastWidth = window.innerWidth;
      if (Math.abs(scale - 1) < 0.05) baselineHeight = Math.max(baselineHeight, window.innerHeight, height);

      // Keep the keyboard state across brief focus gaps until the visible area recovers.
      const nextKeyboardOpen = isSoftwareKeyboardOpen({
        width: window.innerWidth, height, baselineHeight, scale, editing: textInputFocused || keyboardOpen,
      });
      if (active !== dismissedKeyboardAt || nextKeyboardOpen) dismissedKeyboardAt = null;
      // Android can close its keyboard while leaving the input focused.
      if (keyboardOpen && !nextKeyboardOpen && textInputFocused && baselineHeight - height <= 140) {
        dismissedKeyboardAt = active;
      }
      keyboardOpen = nextKeyboardOpen;
      const editing = textInputFocused && active !== dismissedKeyboardAt;
      const offset = Math.max(0, Math.round(visual?.offsetTop ?? 0));
      const keyboard = keyboardOpen;
      const visibleHeight = Math.abs(scale - 1) < 0.05 ? height : 0;
      setViewport((previous) => {
        // Blur can precede a button's click. Keep the note/timer panel still
        // until the keyboard closes, but never pass its pan to the picker.
        const setKeyboard = setEditorOpen && keyboard && (editingSetText || previous.setKeyboard);
        const top = setKeyboard ? offset : 0;
        if (previous.height === visibleHeight && previous.top === top && previous.keyboard === keyboard &&
          previous.setKeyboard === setKeyboard && previous.editing === editing) return previous;
        return { height: visibleHeight, top, keyboard, setKeyboard, editing };
      });
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    schedule();
    visual?.addEventListener("resize", schedule);
    visual?.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);
    document.addEventListener("focusin", schedule);
    document.addEventListener("focusout", schedule);
    return () => {
      cancelAnimationFrame(frame);
      visual?.removeEventListener("resize", schedule);
      visual?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("focusin", schedule);
      document.removeEventListener("focusout", schedule);
    };
  }, []);

  const style = viewport.height ? {
    "--visual-height": `${viewport.height}px`,
    "--visual-top": `${viewport.top}px`,
  } as CSSProperties : undefined;

  return <div className="min-h-dvh bg-[var(--canvas)]" data-records-viewport data-keyboard-open={viewport.keyboard}
    data-set-keyboard={viewport.setKeyboard} data-text-editing={viewport.editing} style={style}>{children}</div>;
}
