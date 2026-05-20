"use client";

import { useEffect } from "react";
import type { FsrsGrade } from "@/lib/srs/fsrs";
import { cn } from "@/lib/utils";

interface GradeBarProps {
  onGrade: (grade: FsrsGrade) => void;
  disabled?: boolean;
}

const BUTTONS: Array<{
  grade: FsrsGrade;
  label: string;
  key: string;
  shortcut: string;
  className: string;
}> = [
  {
    grade: "again",
    label: "Again",
    key: "1",
    shortcut: "1",
    className: "bg-rose-500 hover:bg-rose-600 text-white",
  },
  {
    grade: "hard",
    label: "Hard",
    key: "2",
    shortcut: "2",
    className: "bg-amber-500 hover:bg-amber-600 text-white",
  },
  {
    grade: "good",
    label: "Good",
    key: "3",
    shortcut: "3",
    className: "bg-emerald-500 hover:bg-emerald-600 text-white",
  },
  {
    grade: "easy",
    label: "Easy",
    key: "4",
    shortcut: "4",
    className: "bg-sky-500 hover:bg-sky-600 text-white",
  },
];

export function GradeBar({ onGrade, disabled }: GradeBarProps) {
  useEffect(() => {
    if (disabled) return;
    function onKeyDown(e: KeyboardEvent) {
      const found = BUTTONS.find((b) => b.key === e.key);
      if (found) {
        e.preventDefault();
        onGrade(found.grade);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onGrade, disabled]);

  return (
    <div className="grid grid-cols-4 gap-2">
      {BUTTONS.map((b) => (
        <button
          key={b.grade}
          type="button"
          disabled={disabled}
          onClick={() => {
            navigator.vibrate?.(10);
            onGrade(b.grade);
          }}
          className={cn(
            "relative flex flex-col items-center gap-0.5 rounded-lg px-2 py-3 text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50",
            b.className,
          )}
        >
          <span>{b.label}</span>
          <span className="text-[10px] opacity-70">{b.shortcut}</span>
        </button>
      ))}
    </div>
  );
}
