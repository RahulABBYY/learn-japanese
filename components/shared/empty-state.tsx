"use client";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  blurb: string;
  motif?: "daruma" | "torii" | "cat";
  className?: string;
}

export function EmptyState({ title, blurb, motif = "daruma", className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border bg-card/90 p-6 text-center shadow-sm",
        className,
      )}
    >
      <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-primary/8">
        <Motif motif={motif} />
      </div>
      <p className="text-base font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{blurb}</p>
    </div>
  );
}

function Motif({ motif }: { motif: NonNullable<EmptyStateProps["motif"]> }) {
  if (motif === "torii") {
    return (
      <svg viewBox="0 0 120 120" className="h-16 w-16 text-primary" fill="none" stroke="currentColor" strokeWidth="6">
        <path d="M25 30h70" />
        <path d="M18 44h84" />
        <path d="M35 44v44" />
        <path d="M85 44v44" />
        <path d="M28 88h64" />
      </svg>
    );
  }

  if (motif === "cat") {
    return (
      <svg viewBox="0 0 120 120" className="h-16 w-16 text-primary" fill="none" stroke="currentColor" strokeWidth="5">
        <path d="M34 40l12-14 8 18" />
        <path d="M86 40 74 26l-8 18" />
        <path d="M32 50c0-15 13-26 28-26s28 11 28 26v18c0 16-13 28-28 28S32 84 32 68V50Z" />
        <path d="M48 62h.01" />
        <path d="M72 62h.01" />
        <path d="M52 78c5 5 11 5 16 0" />
        <path d="M26 66h18M76 66h18M24 78h18M78 78h18" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 120" className="h-16 w-16 text-primary" fill="none" stroke="currentColor" strokeWidth="5">
      <circle cx="60" cy="60" r="30" />
      <path d="M30 60c0-18 14-32 30-32s30 14 30 32" />
      <path d="M46 60h.01M74 60h.01" />
      <path d="M46 82c6-5 22-5 28 0" />
    </svg>
  );
}
