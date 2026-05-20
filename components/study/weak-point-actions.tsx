"use client";

import { useState } from "react";
import { AlertCircle, PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { recordWeakPoint } from "@/lib/study/journal";
import type { WeakPointSource } from "@/lib/db/schema";

interface WeakPointActionsProps {
  sourceType: WeakPointSource;
  sourceId: string;
  prompt: string;
  route: string;
  tags?: string[];
}

export function WeakPointActions(props: WeakPointActionsProps) {
  const [busy, setBusy] = useState<"wrong" | "shaky" | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  async function mark(kind: "wrong" | "shaky") {
    setBusy(kind);
    try {
      await recordWeakPoint({
        kind,
        sourceType: props.sourceType,
        sourceId: props.sourceId,
        prompt: props.prompt,
        route: props.route,
        tags: props.tags,
      });
      setSaved(kind === "wrong" ? "Marked wrong" : "Marked shaky");
      window.setTimeout(() => setSaved(null), 1600);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" variant="outline" disabled={busy !== null} onClick={() => void mark("wrong")}>
        <AlertCircle className="h-4 w-4" />
        I got this wrong
      </Button>
      <Button type="button" size="sm" variant="ghost" disabled={busy !== null} onClick={() => void mark("shaky")}>
        <PencilLine className="h-4 w-4" />
        I&apos;m shaky
      </Button>
      {saved && <span className="text-xs text-muted-foreground">{saved}</span>}
    </div>
  );
}
